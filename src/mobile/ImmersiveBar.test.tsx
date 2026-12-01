// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ImmersiveBar } from "./ImmersiveBar";
import en from "../i18n/locales/en";

const shown = () => document.documentElement.hasAttribute("data-immersive-bar");

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("data-immersive-bar");
});

describe("full screen's strip along the top", () => {
  it("shows the title row on a tap, and takes it away again on the page's next tap", () => {
    render(<ImmersiveBar t={en} />);
    expect(shown()).toBe(false);

    act(() => screen.getByLabelText(en.immersiveBarShow).click());
    expect(shown()).toBe(true);
    expect(
      screen.queryByLabelText(en.immersiveBarShow),
    ).not.toBeInTheDocument();

    // Anywhere but the row itself: the tap is the page's again.
    fireEvent.pointerDown(document.body);
    expect(shown()).toBe(false);
    expect(screen.getByLabelText(en.immersiveBarShow)).toBeInTheDocument();
  });

  it("keeps the row while a button in it is pressed", () => {
    render(<ImmersiveBar t={en} />);
    act(() => screen.getByLabelText(en.immersiveBarShow).click());
    const row = document.createElement("header");
    row.className = "window-bar";
    const button = document.createElement("button");
    row.append(button);
    document.body.append(row);

    fireEvent.pointerDown(button);
    expect(shown()).toBe(true);
    row.remove();
  });
});
