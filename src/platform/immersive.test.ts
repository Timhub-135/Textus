// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { applyImmersive } from "./immersive";

describe("full screen on Android", () => {
  afterEach(() => {
    delete (window as { TextusAndroid?: unknown }).TextusAndroid;
  });

  it("asks the app to hide the system's bars, and to show them again", () => {
    const calls: boolean[] = [];
    (window as { TextusAndroid?: unknown }).TextusAndroid = {
      setImmersive: (on: boolean) => calls.push(on),
    };
    applyImmersive(true);
    applyImmersive(false);
    expect(calls).toEqual([true, false]);
  });

  it("does nothing where there are no bars to hide", () => {
    expect(() => applyImmersive(true)).not.toThrow();
  });
});
