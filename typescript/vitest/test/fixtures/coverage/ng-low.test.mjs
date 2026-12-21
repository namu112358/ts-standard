import { expect, test } from "vitest";

import { sign } from "./sign.mjs";

test("正の数", () => {
  expect(sign(1)).toBe("plus");
});
