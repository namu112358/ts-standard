import base from "textlint-rule-preset-check-presets/typescript/oxfmt.json" with { type: "json" };

export default {
  ...base,
  ignorePatterns: [...base.ignorePatterns, ".copier-answers.yml"],
};
