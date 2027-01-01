import { defineConfig } from "./.datamitsu/knip.config.js";

export default defineConfig({
  workspaces: {
    "packages/fastify": {
      entry: ["example/buildSwagger.ts", "example/main.ts"],
    },
    "spa-guard/spa-guard": {
      entry: ["scripts/generate-fallback.ts"],
    },
    website: {
      ignoreDependencies: [
        "@docusaurus/plugin-ideal-image",
        "docusaurus-plugin-copy-page-button",
        "docusaurus-plugin-llms",
      ],
    },
  },
});
