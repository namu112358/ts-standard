import base from "textlint-rule-preset-check-presets/typescript/dependency-cruiser/base.mjs";

/** 依存の向きの決まり。共通の決まりに、このリポジトリだけの決まりを足す。アプリの層ができたら、層の間の向きをここに足す。 */
export default {
  ...base,
  forbidden: [
    ...base.forbidden,
    {
      name: "scripts-node-only",
      comment:
        "scripts/ は、依存を入れる前の環境でも node だけで動く必要がある。Node の標準のモジュールと、同じ場所のファイルだけを読む。",
      severity: "error",
      from: { path: "^scripts/" },
      to: { dependencyTypesNot: ["core", "local"] },
    },
  ],
};
