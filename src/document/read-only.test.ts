// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { openReadOnly } from "./read-only";

describe("how a file opens", () => {
  it("keeps the way it was left, either way", () => {
    expect(openReadOnly(true, true, false)).toBe(true);
    expect(openReadOnly(false, true, true)).toBe(false);
    expect(openReadOnly(false, false, true)).toBe(false);
  });

  it("opens Markdown as Settings says, anything else to edit", () => {
    expect(openReadOnly(null, true, true)).toBe(true);
    expect(openReadOnly(null, true, false)).toBe(false);
    expect(openReadOnly(null, false, true)).toBe(false);
  });
});
