
import js from "@eslint/js";
import globals from "globals";

export default [
  {
    ignores: [
      "node_modules/",
      "dist/",
      "build/",
      "coverage/",
      "logs/",
    ],
  },

  js.configs.recommended,

  {
    files: ["**/*.js"],

    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,
      },
    },

    rules: {
      // Variables
      "no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],

      "no-undef": "error",

      // Code quality
      "no-console": "off",
      "no-debugger": "warn",
      "no-duplicate-imports": "error",
      "eqeqeq": ["error", "always"],

      // Formatting
      "semi": ["error", "always"],
      "quotes": ["error", "double"],
    },
  },
];
