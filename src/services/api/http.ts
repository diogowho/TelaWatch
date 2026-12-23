import { z } from "zod";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly kind: "network" | "http" | "parse" | "config",
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Fetches JSON and validates it against a Zod schema before it reaches the UI */
export async function fetchJson<T>(
  url: string,
  schema: z.ZodType<T>,
  init?: RequestInit,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: { accept: "application/json", ...init?.headers },
    });
  } catch {
    throw new ApiError("Network request failed", "network");
  }

  if (!response.ok) {
    throw new ApiError(
      `Request failed with status ${response.status}`,
      "http",
      response.status,
    );
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    throw new ApiError("Response was not valid JSON", "parse");
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new ApiError("Response did not match the expected schema", "parse");
  }
  return parsed.data;
}
