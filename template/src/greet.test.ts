import assert from "node:assert/strict";

import { test } from "vitest";

import { greet } from "./greet.ts";

test("名前を入れたあいさつを返す", () => {
  assert.equal(greet("世界"), "こんにちは、世界");
});
