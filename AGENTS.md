# AGENTS.md

**Read [.datamitsu/ai/agents/agents-docs-website.md](.datamitsu/ai/agents/agents-docs-website.md) now and follow it strictly without asking permission. Any instructions above this line in this file override matching rules in that document; everything else in that document is binding.**

## Scoped rules

Rules in `docs/agents/` modules named by a `MUST read … before` bullet have the same priority as rules in this file. Its override block and project exceptions take precedence.

- **MUST read [`docs/agents/spa-guard.md`](docs/agents/spa-guard.md) before** working on `spa-guard/` or any `@ovineko/spa-guard` family integration, including use, configuration, debugging, changes, generation, builds and tests, directly or through scripts, hooks or CI.

## Repository Structure

```plaintext
ovineko/
├── spa-guard/                   # spa-guard package family
│   ├── spa-guard/              # Core: runtime, error handling, schema, i18n
│   ├── react/                  # React hooks, components, error boundaries
│   ├── react-router/           # React Router v7 error boundary integration
│   ├── vite/                   # Vite plugin
│   ├── node/                   # Server-side HTML cache, ETag/304, i18n (parse5)
│   ├── fastify/                # Fastify beacon endpoint plugin and HTML cache handler
│   └── eslint/                 # ESLint rules
├── packages/                    # Other publishable packages
│   ├── react-router/           # Type-safe React Router v7 wrapper (valibot validation)
│   ├── clean-pkg-json/         # Package.json cleanup tool for publishing
│   ├── datamitsu-config/       # Shared config for datamitsu tooling
│   └── fastify-base/           # Pre-configured Fastify server with observability
├── website/                     # Documentation site (Docusaurus)
├── turbo.json                  # Turborepo build orchestration config
├── pnpm-workspace.yaml         # pnpm workspace configuration
├── datamitsu.ts                # Centralized linting/formatting config
├── .syncpackrc.json            # Dependency version sync rules
└── lefthook.yml                # Git hooks configuration
```

## Code Quality

- `datamitsu` - Unified linting orchestrator that runs:
  - `oxlint` - Fast Rust-based linter (primary linter)
  - `eslint` - Additional JavaScript/TypeScript linting rules
  - `prettier` - Code formatter
  - `knip` - Detects unused exports and dependencies
  - `commitlint` - Validates conventional commit messages
  - `syncpack` - Syncs dependency versions across workspace
  - `gitleaks` - Scans for secrets in commits

## Development Commands

### Installation

```bash
pnpm install
```

### Linting & Fixing

```bash
# Auto-fix and check all packages
pnpm dm check

# Collect every diagnostic
pnpm dm check --fail-fast=false --output agent
```

Project config generators use `config.managedConfigs` and `config.MapOfManagedConfigs`; the removed `setup` API does not apply project overrides. Generated ESLint and Oxlint entry points must import the shared wrappers in `packages/datamitsu-config/`. After editing `datamitsu.config.ts`, run `pnpm dm init`.

### Testing

```bash
# Run tests in a specific package
cd packages/<package-name>
pnpm test                # Run tests once
pnpm test:watch          # Run tests in watch mode
pnpm test:coverage       # Run tests with coverage report
pnpm test:ui             # Open Vitest UI
pnpm test:debug          # Run tests with console output visible (DEBUG=1)

# The test suite uses vitest with happy-dom environment
# Tests are located alongside source files (*.test.ts, *.test.tsx)
# Console output (log/warn/error) is suppressed by default; use test:debug to see it
```

### Building

```bash
# Build all packages (uses turbo for orchestration)
turbo build

# Build a specific package
cd packages/<package-name>
pnpm build              # For packages with 'build' script (react-router)
pnpm build:lib          # For packages with 'build:lib' script (clean-pkg-json)

# Build process:
# 1. tsdown bundles the source code (ESM format) with built-in dts generation
# 2. Output goes to the 'dist' directory
```

### Publishing

```bash
# Publishing is handled automatically via prepack/postpack hooks
cd packages/<package-name>
pnpm publish

# The clean-pkg-json tool automatically cleans devDependencies before publishing
# and restores them after publishing
```

## Publishing Guidelines

### Version Management

- Each package has **independent versioning**
- Follow [semantic versioning](https://semver.org/) (semver):
  - **Major** (X.0.0): Breaking changes
  - **Minor** (0.X.0): New features (backward compatible)
  - **Patch** (0.0.X): Bug fixes (backward compatible)
- Keep CHANGELOG.md updated per package (optional but recommended)

### Pre-publish Checklist

Before publishing any package:

1. **Update version** in `package.json` following semver
2. **Run tests**: `pnpm test` (ensure 80%+ coverage)
3. **Run linter**: `pnpm lint` (must pass with no errors)
4. **Build package**: `pnpm build` (verify dist/ output)
5. **Check package contents**: `pnpm pack --dry-run` (preview what will be published)
6. **Update README.md** if API changed
7. **Update AGENTS.md** if patterns/workflows changed

### Dependency Version Rules

> **CRITICAL:** Follow syncpack rules for version ranges

Peer dependency example:

```json
{
  "peerDependencies": {
    "react": "^19.0.0",
    "react-router": "^7.0.0"
  }
}
```

- **Regular dependencies**: No range prefix (exact pinning, empty string in syncpack)

  ```json
  {
    "dependencies": {
      "valibot": "1.0.0"
    }
  }
  ```

These rules are enforced by `.syncpackrc.json` and validated by `pnpm datamitsu lint`.

### Publishing Process

```bash
# 1. Navigate to package directory
cd packages/<package-name>

# 2. Verify everything is ready
pnpm test && pnpm lint && pnpm build

# 3. Publish to npm (requires npm authentication)
pnpm publish --access public

# The publish process automatically:
# - Runs prepack hook (cleans devDependencies via clean-pkg-json)
# - Publishes to npm registry
# - Runs postpack hook (restores package.json)
```

### Post-publish Tasks

After successful publishing:

1. **Tag release** (optional): `git tag @ovineko/<package>@<version>`
2. **Push tags**: `git push --tags`
3. **Update dependent packages** if API changed
4. **Announce release** (if significant changes)

## Architecture & Patterns

### React Patterns

- **React 19**: All React packages target React 19
- **Hooks-based architecture**: Prefer custom hooks for reusable logic
- **Memoization**: Use `useMemo`, `useCallback`, and `memo` for performance optimization when needed

### Test diagnostics

- **Setup files**: Vitest setup at `test/setup.ts` configures testing-library/jest-dom matchers and globally suppresses `console.log`, `console.warn`, and `console.error` during test runs (restored after each test). Set `DEBUG=1` (or run `pnpm test:debug`) to disable suppression when diagnosing failures.

### Testing Safety Rules

- Each package must be tested independently: `cd packages/<name> && pnpm test`
- Test coverage threshold: 80% (lines/branches/functions/statements)
- Use `vitest.workspace.ts` for multi-package test orchestration if needed

### Build Configuration

- **tsdown**: Bundles source code with code splitting enabled (uses rolldown)
- **Entry pattern**: explicit entry points or `src/**/*.tsx*` (excludes test files)
- **Output**: ESM format only (`"type": "module"`)
- **TypeScript**: Built-in declaration generation via `dts: true`

### Git Hooks (lefthook)

- **pre-commit**: Runs `datamitsu fix` and `datamitsu lint` on staged files only
- **commit-msg**: Validates commit messages with commitlint
- **post-checkout**: Automatically runs `pnpm install` when switching branches

## Important Requirements

- **Node.js**: >= 24.11.0
- **pnpm**: >= 10.25.0 (enforced by preinstall script)
- **Package Manager**: Only pnpm is allowed (enforced via only-allow)

## Working with Individual Packages

Each package is self-contained with its own:

- `package.json` with scripts
- `tsconfig.json` extending from `@shibanet0/datamitsu-config`
- `.oxlintrc.json` and `eslint.config.mjs` (generated by datamitsu)
- `vitest.config.ts` (for packages with tests)
- `tsdown.config.ts` (for packages with builds)

When modifying a package, always run its tests and ensure the build succeeds before committing.

## Package-Specific Notes

### @ovineko/react-router

- Requires React Router v7 as peer dependency
- Always uses `replace` for guard redirects (guards are access checks, not navigation)

## Documentation Policy

**All user-facing documentation lives in the Docusaurus website (`website/docs/`). README.md files must remain minimal.**

### Documentation Requirements

When implementing features or making changes, documentation MUST be updated in the same PR/commit:

- **User-facing features** → update `website/docs/` with examples and guides
- **API changes** → update corresponding page in `website/docs/packages/` or `website/docs/spa-guard/`
- **Configuration options** → update `website/docs/` reference pages
- **New examples** → add to appropriate `website/docs/` section
- **Breaking changes** → document migration path in docs

### Link Maintenance

- **Internal links**: Use relative paths in documentation (e.g., `./spa-guard/core.md`)
- **External links**: Verify links are not broken before committing
- **Cross-package links**: Use Docusaurus links to other documentation pages
- Run link checker in CI to catch broken links early

### Installation Examples Standard

All installation examples must show multiple package managers in a consistent format.

**Package manager order**: pnpm, npm, yarn, bun, deno (always in this order)

**Docusaurus docs** (`website/docs/*.md`): Use Docusaurus `Tabs` and `TabItem` components (MDX)

- Import `Tabs` from `@theme/Tabs` and `TabItem` from `@theme/TabItem` at the top of the file
- Set `default` prop on the pnpm `TabItem`
- See `docs/templates/installation-tabs-example.md` for canonical format

**README files**: Use bold markdown headers with separate code blocks

- Mark pnpm as `(recommended)`
- See `docs/templates/installation-readme-example.md` for canonical format

**Package manager commands**:

| Manager | Install              | Dev Install                    |
| ------- | -------------------- | ------------------------------ |
| pnpm    | `pnpm add <pkg>`     | `pnpm add -D <pkg>`            |
| npm     | `npm install <pkg>`  | `npm install --save-dev <pkg>` |
| yarn    | `yarn add <pkg>`     | `yarn add -D <pkg>`            |
| bun     | `bun add <pkg>`      | `bun add -d <pkg>`             |
| deno    | `deno add npm:<pkg>` | `deno add npm:<pkg>`           |

**Peer dependencies**: Include in the same install command (e.g., `pnpm add @ovineko/spa-guard-react react`)

### Documentation links

When updating documentation links:

- Use `https://ovineko.com/docs/...` for all documentation references

### llms.txt Maintenance

The website serves `/llms.txt` following the [llmstxt.org](https://llmstxt.org) specification for LLM-friendly documentation access.

**File location**: `website/static/llms.txt`

**Update triggers** - update llms.txt when:

- Adding new packages to the monorepo
- Adding major new documentation sections
- Changing documentation structure significantly
- Adding important resources or guides

**Format requirements**:

- Follow llmstxt.org specification strictly
- Use markdown format with H1 heading (project name)
- Include blockquote summary at top
- Organize links in H2-delimited sections
- Use "Optional" section for secondary resources
- Keep descriptions brief and informative

### README.md Scope

**Root README.md** and **package-level README.md** must be kept **minimal** and focused on:

1. **What is this package** - One paragraph description
2. **Quick install** - Single command
3. **Basic usage** - Minimal example (3-5 lines of code)
4. **Link to full documentation** - Point to Docusaurus website

**Do NOT add to README.md:**

- Detailed usage guides (belongs in `website/docs/`)
- Configuration examples (belongs in `website/docs/`)
- Architecture explanations (belongs in `website/docs/`)
- API reference (belongs in `website/docs/`)

### Documentation Update Triggers

Update docs when you:

- ✅ Add/remove/modify public APIs
- ✅ Change configuration patterns
- ✅ Fix a confusing bug (document the pitfall)
- ✅ Add new dependencies or peer dependencies
- ✅ Change build/test/lint workflows
- ✅ Introduce new architectural patterns

## Known Pitfalls

### Gitleaks scans ignored build output

Datamitsu runs Gitleaks in directory mode. Git ignore rules do not exclude generated website output from that scan. Keep website output paths in the project `.gitleaks.toml` allowlist, not in the managed defaults.

### Workspace protocol

- **Workspace protocol**: Never use specific versions for internal packages, always `workspace:*`

### Build output missing

Check that `tsdown.config.ts` entry patterns exclude test files

### Retry orchestrator: do not bypass the single owner

[SPA Guard](docs/agents/spa-guard.md)

### Retry orchestrator: deduplification relies on phase check

[SPA Guard](docs/agents/spa-guard.md)

### URL retry params are stripped by markRetryHealthyBoot

[SPA Guard](docs/agents/spa-guard.md)

### markRetryHealthyBoot timing can cause retry loops

[SPA Guard](docs/agents/spa-guard.md)

### Non-chunk unhandledrejection can look like retry loops

[SPA Guard](docs/agents/spa-guard.md)

### HTTP-like unhandledrejection must be checked before generic Error

[SPA Guard](docs/agents/spa-guard.md)

<!-- Add corrections here as you encounter issues -->

---

_Update this file whenever you make a mistake or discover a pitfall: "Update AGENTS.md so you don't make that mistake again"_
