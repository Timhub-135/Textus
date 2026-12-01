import { useLayoutEffect } from "react";
import { applyImmersive } from "../platform/immersive";
import { canHideSystemBars } from "../platform/capabilities";

/**
 * Settings' Full screen on Android: the system's bars go (MainActivity.kt)
 * and so does the app's title row (styles/immersive.css), leaving the
 * document. The handle along the top (ImmersiveBar) brings the row back.
 */
export function useImmersive(immersiveMode: boolean): void {
  // Before paint: the title row's going is layout, not a transition.
  useLayoutEffect(() => {
    // Nothing to hide where the bars can't be (a browser, iOS): the page
    // keeps its title row and never asks the bridge for anything.
    if (!canHideSystemBars) return;
    const on = immersiveMode;
    document.documentElement.toggleAttribute("data-immersive", on);
    applyImmersive(on);
    // Leaving the page takes the attribute with it; the app itself going
    // away needs no "show them again" (Android ends the activity).
    return () => document.documentElement.removeAttribute("data-immersive");
  }, [immersiveMode]);
}
