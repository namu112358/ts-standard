import base from "textlint-rule-preset-check-presets/typescript/vitest/base.mjs";
import { defineConfig, mergeConfig } from "vitest/config";

export default mergeConfig(base, defineConfig({}));
