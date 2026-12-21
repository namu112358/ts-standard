import { expect, test } from "vitest";

import { double, sign } from "./sign.mjs";

test("符号", () => {
  expect([sign(1), sign(-1), sign(0)]).toEqual(["plus", "minus", "zero"]);
});

test("2 倍", () => {
  expect(double(2)).toBe(4);
});
