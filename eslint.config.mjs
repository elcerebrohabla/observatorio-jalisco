// Revisión del JavaScript del sitio. Sin framework: módulos ES que usan las globales
// de MapLibre y PMTiles cargadas desde /vendor.
import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["site/vendor/**", "node_modules/**", ".venv/**", ".impeccable/**"] },
  js.configs.recommended,
  {
    files: ["site/**/*.mjs"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: { ...globals.browser, maplibregl: "readonly", pmtiles: "readonly" },
    },
    rules: {
      "no-unused-vars": ["error", { args: "after-used" }],
      eqeqeq: ["error", "always", { null: "ignore" }],
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-script-url": "error",
    },
  },
  {
    files: ["scripts/**/*.mjs", "test/**/*.mjs", "eslint.config.mjs"],
    languageOptions: { ecmaVersion: 2022, sourceType: "module", globals: globals.node },
  },
];
