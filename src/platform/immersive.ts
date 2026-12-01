import { androidBridge } from "./android-bridge";

/**
 * Full screen: hides Android's status and navigation bars, the page taking
 * their room (src-tauri/android/MainActivity.kt). Nothing happens elsewhere,
 * and on iOS there is no bridge to ask.
 */
export function applyImmersive(on: boolean): void {
  androidBridge()?.setImmersive(on);
}
