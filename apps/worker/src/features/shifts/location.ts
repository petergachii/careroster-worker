import * as Location from "expo-location";
import type { AttendanceLocation } from "@careroster/contracts";

/**
 * One location reading for a single clock action. Called only when the
 * organisation allows location evidence and the worker ticked the box. Never
 * watched, never in the background; a refusal or failure returns null and the
 * clock action goes ahead without it.
 */
export async function getLocationOnce(timeoutMs = 10_000): Promise<AttendanceLocation | null> {
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status !== "granted") return null;
    const reading = Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs));
    const pos = await Promise.race([reading, timeout]);
    if (!pos) return null;
    return {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracy_m: pos.coords.accuracy == null ? undefined : Math.round(pos.coords.accuracy),
    };
  } catch {
    return null;
  }
}
