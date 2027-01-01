import { defineConfig } from "./.datamitsu/knip.config.js";

export default defineConfig({
  workspaces: {
    "spa-guard/spa-guard": {
      entry: ["scripts/generate-fallback.ts"],
    },
    website: {
      // withOvinekoDocs resolves these plugins from its own dependencies.
      ignoreDependencies: [
        "@docusaurus/plugin-ideal-image",
        "docusaurus-plugin-copy-page-button",
        "docusaurus-plugin-llms",
      ],
    },
  },
});
