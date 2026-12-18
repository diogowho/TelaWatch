import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";

// Both expo-notifications and expo-location return a { status } shape
type PermissionResponseLike = { status: string };

// Drives a settings switch from a system permission: flipping on requests the
// permission the first time
// The switch (hopefully) also turns off if the permission was
// revoked in the system Settings while the app was away
export function usePermissionToggle(
  getPermissions: () => Promise<PermissionResponseLike>,
  requestPermissions: () => Promise<PermissionResponseLike>,
  enabled: boolean,
  setEnabled: (enabled: boolean) => void,
) {
  const [granted, setGranted] = useState<boolean | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getPermissions().then((response) => {
        if (cancelled) return;
        const isGranted = response.status === "granted";
        setGranted(isGranted);
        if (!isGranted) setEnabled(false);
      });
      return () => {
        cancelled = true;
      };
    }, [getPermissions, setEnabled]),
  );

  const toggle = useCallback(async () => {
    if (enabled) {
      setEnabled(false);
      return;
    }
    const current = await getPermissions();
    const result =
      current.status === "granted" ? current : await requestPermissions();
    const isGranted = result.status === "granted";
    setGranted(isGranted);
    setEnabled(isGranted);
  }, [enabled, getPermissions, requestPermissions, setEnabled]);

  return { value: enabled && granted !== false, toggle };
}
