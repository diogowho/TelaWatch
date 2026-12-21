import { z } from "zod";
import {
  doc,
  onSnapshot,
  type FirestoreError,
  type Unsubscribe,
} from "firebase/firestore";

import { db } from "@/services/firebase";
import { timestampSchema } from "@/services/firebase/schemas";

export interface ProfileDoc {
  bio: string;
  updatedAt: Date | null;
}

// The profile document users/{uid} holds profile fields like the bio
const profileDocSchema = z.object({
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
        onNext({ bio: "", updatedAt: null });
        return;
      }
      const parsed = profileDocSchema.safeParse(snapshot.data());
      onNext(parsed.success ? parsed.data : { bio: "", updatedAt: null });
    },
    onError,
  );
}
