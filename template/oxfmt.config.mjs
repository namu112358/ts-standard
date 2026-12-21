import base from "textlint-rule-preset-ts-standard/typescript/oxfmt.json" with { type: "json" };

export default {
  ...base,
  ignorePatterns: [...base.ignorePatterns, ".copier-answers.yml"],
};
