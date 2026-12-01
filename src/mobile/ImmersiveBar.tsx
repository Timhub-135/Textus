import { useEffect, useLayoutEffect, useState } from "react";
import type { Strings } from "../i18n/strings";

/**
 * Full screen's way back to the app's chrome: a short handle along the
 * phone screen's top edge (styles/immersive.css) whose tap shows the title
 * row over the page. The row goes again with the next tap anywhere else, so
 * one tap to look, one to write.
 *
 * Drawn only while full screen is on (use-immersive.ts).
 */
export function ImmersiveBar({ t }: { t: Strings }) {
  const [shown, setShown] = useState(false);
  // The stylesheet's switch, put on the root as a layout effect so the row
  // is never painted half-away.
  useLayoutEffect(() => {
    document.documentElement.toggleAttribute("data-immersive-bar", shown);
    return () => document.documentElement.removeAttribute("data-immersive-bar");
  }, [shown]);
  useEffect(() => {
    if (!shown) return;
    // Capture, and on the press rather than its click: the tap that takes
    // the row away is the page's again, and a button in the row (a menu, a
    // tab) still gets it.
    const away = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest(".window-bar"))
        return;
      setShown(false);
    };
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [shown]);
  if (shown) return null;
  return (
    <button
      type="button"
      className="immersive-bar"
      aria-label={t.immersiveBarShow}
      onClick={() => setShown(true)}
    />
  );
}
