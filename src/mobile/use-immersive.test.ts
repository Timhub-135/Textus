// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useImmersive } from "./use-immersive";

// A phone that can hide the system's bars: the flag is read as the module
// loads, so it is what the test replaces.
vi.mock("../platform/capabilities", () => ({
  canHideSystemBars: true,
  isIOSApp: false,
  isDesktopApp: false,
}));

const calls: boolean[] = [];
const marked = () => document.documentElement.hasAttribute("data-immersive");

beforeEach(() => {
  calls.length = 0;
  (window as { TextusAndroid?: unknown }).TextusAndroid = {
    setImmersive: (on: boolean) => calls.push(on),
  };
});

afterEach(() => {
  document.documentElement.removeAttribute("data-immersive");
  delete (window as { TextusAndroid?: unknown }).TextusAndroid;
});

describe("full screen following the setting", () => {
  it("marks the page and hides the bars while the setting is on, and puts both back when off", () => {
    const { rerender } = renderHook(
      ({ full }: { full: boolean }) => useImmersive(full),
      { initialProps: { full: true } },
    );
    expect(marked()).toBe(true);
    expect(calls).toEqual([true]);
    rerender({ full: false });
    expect(marked()).toBe(false);
    expect(calls).toEqual([true, false]);
  });

  it("leaves the page alone when it starts off", () => {
    renderHook(() => useImmersive(false));
    expect(marked()).toBe(false);
    expect(calls).toEqual([false]);
  });
});
