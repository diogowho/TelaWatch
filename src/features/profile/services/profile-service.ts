import { z } from "zod";
import {
  doc,
  onSnapshot,
  runTransaction,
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

// Thrown when the requested handle already belongs to another user
export class HandleTakenError extends Error {
  readonly code = "handle-taken";
}

// merge keeps fields that are not part of the update. When the handle changes
// it is reserved atomically in a top level handles/{handle} collection, so two
// users can never end up with the same handle (the security rules also reject
// creating a handles doc that already exists)
export async function updateProfileDoc(
  uid: string,
  update: ProfileDocUpdate,
): Promise<void> {
  const handleChanging = typeof update.handle === "string";
  const newHandle = (update.handle ?? "").toLowerCase();

  await runTransaction(db, async (transaction) => {
    const userRef = doc(db, "users", uid);

    // All reads must happen before any write inside a transaction
    const userSnap = handleChanging ? await transaction.get(userRef) : null;
    const oldHandle =
      userSnap !== null && userSnap.exists()
        ? ((userSnap.data().handle as string | undefined) ?? null)
        : null;

    const newHandleRef =
      handleChanging && newHandle !== "" ? doc(db, "handles", newHandle) : null;
    const newHandleSnap = newHandleRef
      ? await transaction.get(newHandleRef)
      : null;

    // Only release the old handle when its reservation doc actually exists
    // and belongs to this user, deleting a missing doc would be denied by the
    // rules and fail the whole transaction
    const releaseOldHandle =
      handleChanging && oldHandle !== null && oldHandle !== newHandle;
    const oldHandleRef = releaseOldHandle
      ? doc(db, "handles", oldHandle)
      : null;
    const oldHandleSnap = oldHandleRef
      ? await transaction.get(oldHandleRef)
      : null;

    if (newHandleSnap !== null && newHandleSnap.exists()) {
      if (newHandleSnap.data().uid !== uid) throw new HandleTakenError();
    } else if (newHandleRef !== null) {
      transaction.set(newHandleRef, { uid, createdAt: serverTimestamp() });
    }

    if (
      oldHandleRef !== null &&
      oldHandleSnap !== null &&
      oldHandleSnap.exists() &&
      oldHandleSnap.data().uid === uid
    ) {
      transaction.delete(oldHandleRef);
    }

    transaction.set(
      userRef,
      { ...update, updatedAt: serverTimestamp() },
      { merge: true },
    );
  });
}
