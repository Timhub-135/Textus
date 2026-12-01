// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const PLATFORM_JS = readFileSync(
  "src/plugins/host/runtime/platform.js",
  "utf8",
);

/** What an older WebView doesn't have, and the runtime fills before a
 *  plugin's own code runs. */
const FILLS: [object, string][] = [
  [Promise, "withResolvers"],
  [Promise, "try"],
  [Array.prototype, "toSorted"],
  [Array.prototype, "toReversed"],
  [Array.prototype, "with"],
  [Object, "groupBy"],
  [Map, "groupBy"],
  [URL, "parse"],
  [Uint8Array.prototype, "toHex"],
  [Uint8Array.prototype, "toBase64"],
];

const properties = (target: object) => target as Record<string, unknown>;

/** A filled member called the way its library would: on its own receiver. */
const call = (target: object, name: string, ...args: unknown[]): unknown =>
  (properties(target)[name] as (...all: unknown[]) => unknown).call(
    target,
    ...args,
  );

it("fills the newer APIs a plugin's library may call on an older WebView", async () => {
  const saved = FILLS.map(([target, name]) =>
    Object.getOwnPropertyDescriptor(target, name),
  );
  for (const [target, name] of FILLS)
    Object.defineProperty(target, name, {
      configurable: true,
      writable: true,
      value: undefined,
    });
  try {
    (0, eval)(PLATFORM_JS);
    // The PDF reader's pdf.js stops on this one: a promise and its setters.
    const made = call(Promise, "withResolvers") as {
      promise: Promise<number>;
      resolve: (value: number) => void;
    };
    made.resolve(7);
    expect(await made.promise).toBe(7);
    expect(call(Promise, "try", () => 3)).toBeInstanceOf(Promise);
    expect(call([3, 1], "toSorted")).toEqual([1, 3]);
    expect(call([1, 2], "toReversed")).toEqual([2, 1]);
    expect(call([1, 2, 3], "with", -1, 9)).toEqual([1, 2, 9]);
    expect(
      call(Object, "groupBy", [1, 2, 3], (n: number) => String(n % 2)),
    ).toEqual({ 1: [1, 3], 0: [2] });
    expect(
      (
        call(Map, "groupBy", [1, 2], (n: number) => n) as Map<number, number[]>
      ).get(2),
    ).toEqual([2]);
    expect((call(URL, "parse", "https://example.com/a") as URL).pathname).toBe(
      "/a",
    );
    expect(call(new Uint8Array([0, 15]), "toHex")).toBe("000f");
    expect(call(new Uint8Array([104, 105]), "toBase64")).toBe("aGk=");
  } finally {
    saved.forEach((descriptor, at) => {
      const [target, name] = FILLS[at];
      if (descriptor) Object.defineProperty(target, name, descriptor);
      else delete properties(target)[name];
    });
  }
});
