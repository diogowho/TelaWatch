// Tracks whether the gate sheet was swiped away instead of closed 😎👌
// through one of its buttons, so the gated screen can fall back to Home
// instead of presenting the sheet again in a loop 😎
let dismissedByGesture = false;

export function wasGateDismissedByGesture(): boolean {
  return dismissedByGesture;
}

export function markGateDismissedByGesture(): void {
  dismissedByGesture = true;
}

export function clearGateDismissedByGesture(): void {
  dismissedByGesture = false;
}
