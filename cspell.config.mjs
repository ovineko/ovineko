import { defineConfig } from "./.datamitsu/cspell.config.mjs";

export default defineConfig((prev) => ({
  ...prev,
  dictionaries: [...(prev.dictionaries ?? []), "ovineko"],
  dictionaryDefinitions: [
    ...(prev.dictionaryDefinitions ?? []),
    { name: "ovineko", path: "./cspell-words.txt" },
  ],
}));
