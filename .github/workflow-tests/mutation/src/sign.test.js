import { expect, test } from "vitest";

import { sign } from "./sign.js";

test("符号", () => {
  expect(sign(2)).toBe("plus");
  expect(sign(-2)).toBe("minus");
  expect(sign(0)).toBe("zero");
});
