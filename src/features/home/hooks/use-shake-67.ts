import { Accelerometer } from "expo-sensors";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

const CHANCE = 1 / 2;
// how strong the shake must be, in g's (no idea whgat the perfect number would be!)
const SHAKE_THRESHOLD = 1.7;
// ignore shakes right after another one
const COOLDOWN_MS = 2000;
// how long the 67 stays on screen
const SHOW_MS = 2000;

export function useShake67() {
  const [show67, setShow67] = useState(false);
  const lastShakeAt = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback(() => {
    setShow67(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setShow67(false), SHOW_MS);
  }, []);

  useFocusEffect(
    useCallback(() => {
      Accelerometer.setUpdateInterval(100);

      const subscription = Accelerometer.addListener(({ x, y, z }) => {
        const force = Math.sqrt(x * x + y * y + z * z);
        const now = Date.now();

        if (
          force <= SHAKE_THRESHOLD ||
          now - lastShakeAt.current < COOLDOWN_MS
        ) {
          return;
        }
        lastShakeAt.current = now;

        if (Math.random() < CHANCE) {
          show();
        }
      });

      return () => {
        subscription.remove();
        if (hideTimer.current) clearTimeout(hideTimer.current);
        setShow67(false);
      };
    }, [show]),
  );

  // long pressing the home logo calls this so the 67 can be tested
  // on a simulator, which apparently has no accelerometer data at all
  // dear apple,
  // why
  // sincerely, wtf
  return { show67, showNow: show };
}
