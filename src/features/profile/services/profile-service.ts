import { z } from "zod";
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type FirestoreError,
  type Unsubscribe,
} from "firebase/firestore";

import { db } from "@/services/firebase";
import { timestampSchema } from "@/services/firebase/schemas";

export interface ProfileDoc {
  displayName: string;
  handle: string;
  bio: string;
  updatedAt: Date | null;
}

export type ProfileDocUpdate = Partial<
  Pick<ProfileDoc, "displayName" | "handle" | "bio">
>;

// The profile document users/{uid} holds the editable profile fields.
// displayName and handle default to "" for documents created before they
// existed (the photo always comes from the Google account)
const profileDocSchema = z.object({
  displayName: z.string().default(""),
  handle: z.string().default(""),
  bio: z.string().default(""),
  updatedAt: timestampSchema,
});

// Live subscription to the user's profile document, validated with Zod
// before it reaches the UI
export function subscribeProfile(
  uid: string,
  onNext: (profile: ProfileDoc) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, "users", uid),
    (snapshot) => {
      // No document yet means an empty profile
      if (!snapshot.exists()) {
        onNext({ displayName: "", handle: "", bio: "", updatedAt: null });
        return;
      }
      const parsed = profileDocSchema.safeParse(snapshot.data());
      onNext(
        parsed.success
          ? parsed.data
          : { displayName: "", handle: "", bio: "", updatedAt: null },
      );
    },
    onError,
  );
}

// merge keeps fields that are not part of the update
export async function updateProfileDoc(
  uid: string,
  update: ProfileDocUpdate,
): Promise<void> {
  await setDoc(
    doc(db, "users", uid),
    { ...update, updatedAt: serverTimestamp() },
    { merge: true },
  );
}
