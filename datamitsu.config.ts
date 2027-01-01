/// <reference path="./.datamitsu/datamitsu.config.d.ts" />

// Project layer on top of the default @shibanet0/datamitsu-config. The engine loads the
// upstream config first and passes its output here as `config`; this function overrides
// only what the monorepo needs and leaves every other managed file to the upstream layer.

const DATAMITSU_CONFIG_PACKAGE = "packages/datamitsu-config";

function lintOverrideImport(context: config.ConfigContext, file: string): string {
  return tools.Path.forImport(
    tools.Path.rel(
      tools.Path.join(context.rootPath, DATAMITSU_CONFIG_PACKAGE, file),
      context.outputDir ?? context.cwdPath,
    ),
  );
}

const knipOverrides = {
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
};

const websiteStylelintOverrides = {
  overrides: [
    {
      files: ["**/*.module.css"],
      rules: {
        "selector-pseudo-class-no-unknown": [true, { ignorePseudoClasses: ["global"] }],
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
};

function getConfig(config: config.Config): config.Config {
  const baseManagedConfigs = config.managedConfigs ?? {};

  const managedConfigs: config.MapOfManagedConfigs = {
    ...baseManagedConfigs,
    "cspell.config.mjs": {
      ...baseManagedConfigs["cspell.config.mjs"],
      expectChainHash: "xxh3:84e8fe2861e794390eb299da516f3d4b",
      content: (context) =>
        renderManagedShim(
          context,
          "cspell.config.mjs",
          `(prev) => ({
  ...prev,
  dictionaries: [...(prev.dictionaries ?? []), "ovineko"],
  dictionaryDefinitions: [
    ...(prev.dictionaryDefinitions ?? []),
    { name: "ovineko", path: "./cspell-words.txt" },
  ],
})`,
        ),
    },
    "knip.config.js": {
      ...baseManagedConfigs["knip.config.js"],
      expectChainHash: "xxh3:3367bb8a2b161dfca86bb5eaf61bb486",
      content: (context) =>
        renderManagedShim(context, "knip.config.js", JSON.stringify(knipOverrides, null, 2)),
    },
    "stylelint.config.mjs": {
      ...baseManagedConfigs["stylelint.config.mjs"],
      expectChainHash: "xxh3:53b337cfc93f09c695902b1c3ef6921f",
      content: (context) =>
        tools.Path.rel(context.cwdPath, context.rootPath) === "website"
          ? renderManagedShim(
              context,
              "stylelint.config.mjs",
              JSON.stringify(websiteStylelintOverrides, null, 2),
            )
          : baseManagedConfigs["stylelint.config.mjs"]?.content?.(context),
    },
    "oxlint.config.mts": {
      ...baseManagedConfigs["oxlint.config.mts"],
      content: (context) => {
        const importPath = lintOverrideImport(context, "oxlint-override-config.mjs");

        return `import { defineConfig } from "${importPath}";
import packageJSON from "./package.json" with { type: "json" };

export default defineConfig(packageJSON);
`;
      },
    },
    ".syncpackrc.json": {
      ...baseManagedConfigs[".syncpackrc.json"],
      content: () => {
        return (
          JSON.stringify(
            {
              semverGroups: [
                {
                  dependencies: ["**"],
                  dependencyTypes: ["peer"],
                  label: "use caret range for all peerDependencies",
                  packages: ["**"],
                  range: "^",
                },
                {
                  dependencies: ["**"],
                  dependencyTypes: ["!peer", "!local"],
                  label: "use exact versions for regular dependencies",
                  packages: ["**"],
                  range: "",
                },
              ],
              versionGroups: [
                {
                  dependencies: ["eslint"],
                  dependencyTypes: ["peer"],
                  label: "spa-guard-eslint supports eslint v9 and v10",
                  packages: ["@ovineko/spa-guard-eslint"],
                  pinVersion: "^9 || ^10",
                },
                {
                  dependencies: ["fastify", "fastify-plugin"],
                  dependencyTypes: ["peer"],
                  label: "spa-guard-fastify supports fastify v4 and v5",
                  packages: ["@ovineko/spa-guard-fastify"],
                  pinVersion: "^5 || ^4",
                },
                {
                  dependencies: ["vite"],
                  dependencyTypes: ["peer"],
                  label: "spa-guard-vite supports vite v7 and v8",
                  packages: ["@ovineko/spa-guard-vite"],
                  pinVersion: "^8 || ^7",
                },
                {
                  dependencies: ["@docusaurus/types"],
                  dependencyTypes: ["peer"],
                  label: "docusaurus-config supports docusaurus v3",
                  packages: ["@ovineko/docusaurus-config"],
                  pinVersion: "^3",
                },
                {
                  dependencies: ["$LOCAL"],
                  dependencyTypes: ["!local"],
                  label: "use workspace protocol for local packages",
                  pinVersion: "workspace:*",
                },
                {
                  dependencies: ["react", "react-dom", "@types/react", "@types/react-dom"],
                  dependencyTypes: ["peer"],
                  label: "react peer dependency uses >=18 range",
                  packages: ["**"],
                  pinVersion: ">=18",
                },
                {
                  dependencies: ["react", "react-dom", "@types/react", "@types/react-dom"],
                  isIgnored: true,
                  label: "allow website to use its own React version",
                  packages: ["website"],
                },
              ],
            },
            null,
            2,
          ) + "\n"
        );
      },
      scope: "git-root",
    },
    "eslint.config.mjs": {
      ...baseManagedConfigs["eslint.config.mjs"],
      content: (context) => {
        const importPath = lintOverrideImport(context, "eslint-override-config.mjs");

        return `import { defineConfig } from "${importPath}";
import packageJSON from "./package.json" with { type: "json" };

export default await defineConfig(
  /** @type {import("@shibanet0/datamitsu-config/type-fest").PackageJson} */ (packageJSON),
);
`;
      },
    },
  };

  return { ...config, ejectConfigs: [...(config.ejectConfigs ?? []), "gitleaks"], managedConfigs };
}

function renderManagedShim(
  context: config.ConfigContext,
  module: string,
  override: string,
): string {
  const importPath = tools.Path.forImport(
    tools.Path.join(context.datamitsuDirFromOutput ?? context.datamitsuDir, module),
  );
  return `import { defineConfig } from "${importPath}";\n\nexport default defineConfig(${override});\n`;
}

globalThis.getConfig = getConfig;

function getMinVersion(): string {
  return "0.8.0";
}

globalThis.getMinVersion = getMinVersion;
