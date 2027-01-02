import { defineConfig } from "oxlint";

type RestrictedImportsRule = ["error", { patterns: { group: string[]; message: string }[] }];

/** Forbids imports matching `groups` with a message that names the violated layer rule. */
const restrictImports = (groups: string[], layerRule: string): RestrictedImportsRule => [
  "error",
  { patterns: [{ group: groups, message: `Layer rule: ${layerRule}. See CONTRIBUTING.md.` }] },
];

export default defineConfig({
  plugins: ["eslint", "typescript", "unicorn", "oxc", "import"],
  ignorePatterns: ["dist", "dist-dts", "coverage", ".changeset"],
  categories: {
    correctness: "error",
    suspicious: "warn",
  },
  rules: {
    eqeqeq: "error",
    "no-nested-ternary": "error",
    "no-param-reassign": "error",
    "import/no-cycle": "error",
    "typescript/consistent-type-definitions": ["error", "interface"],
    "typescript/consistent-type-imports": "error",
    "typescript/explicit-module-boundary-types": "error",
    "typescript/no-explicit-any": "error",
    "typescript/no-non-null-assertion": "error",
    "unicorn/filename-case": ["error", { case: "kebabCase" }],
    "unicorn/no-useless-fallback-in-spread": "error",
  },
  overrides: [
    {
      files: ["src/types/**", "src/constants.ts", "src/labels.ts"],
      rules: {
        "no-restricted-imports": restrictImports(
          ["**/account/**", "**/define/**", "**/detection/**", "**/registry/**", "**/adapters/**"],
          "types, constants and labels import nothing but each other",
        ),
      },
    },
    {
      files: ["src/account/**", "src/define/**"],
      rules: {
        "no-restricted-imports": restrictImports(
          ["**/detection/**", "**/registry", "**/registry/**", "**/adapters/**"],
          "account and define are leaves that only know the types",
        ),
      },
    },
    {
      files: ["src/registry/**"],
      rules: {
        "no-restricted-imports": restrictImports(
          ["**/account/**", "**/detection/**", "**/adapters/**", "**/labels"],
          "registry data imports only define",
        ),
      },
    },
    {
      // Only the built-in detector is bound to the registry, so `createDetector` stays small.
      files: ["src/detection/**"],
      excludeFiles: [
        "src/detection/detect.ts",
        "src/detection/detect-best.ts",
        "src/detection/_internal/builtin-detector.ts",
      ],
      rules: {
        "no-restricted-imports": restrictImports(
          ["**/registry", "**/registry/**", "**/adapters/**"],
          "the detector works on any institution list and never imports the registry",
        ),
      },
    },
    {
      files: ["src/adapters/**"],
      rules: {
        "no-restricted-imports": restrictImports(
          [
            "**/account/**",
            "**/define/**",
            "**/detection/**",
            "**/registry",
            "**/registry/*",
            "!**/registry/institution-ids",
          ],
          "adapters import only types, constants and registry/institution-ids",
        ),
      },
    },
    {
      files: ["**/*.spec.ts", "**/*.bench.ts", "**/*.fixtures.ts"],
      rules: {
        "no-restricted-imports": "off",
        "typescript/no-non-null-assertion": "off",
        "unicorn/consistent-function-scoping": "off",
        "no-useless-concat": "off",
      },
    },
  ],
});
