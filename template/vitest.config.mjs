import base from "textlint-rule-preset-ts-standard/typescript/vitest/base.mjs";
import { defineConfig, mergeConfig } from "vitest/config";

export default mergeConfig(base, defineConfig({}));
