import { defineConfig } from "../.datamitsu/stylelint.config.mjs";

export default defineConfig({
  overrides: [
    {
      files: ["**/*.module.css"],
      rules: {
        "selector-pseudo-class-no-unknown": [
          true,
          {
            ignorePseudoClasses: ["global"],
          },
        ],
      },
    },
    {
      files: ["**/*.css"],
      rules: {
        "selector-class-pattern":
          "^(?:[a-z][a-z0-9]*(?:-[a-z0-9]+)*|DocSearch-[A-Za-z-]+|hero__(?:title|subtitle)|footer--dark|text--center)$",
      },
    },
  ],
});
