// Minimal shape of a Firestore error. The SDK's FirestoreError class has a
// private constructor, so stores use this shape and can also fabricate their
// own error (e.g. the load timeout)
export interface FirestoreErrorLike {
  code: string;
  message: string;
}
