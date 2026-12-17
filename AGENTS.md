# WarUI agent and contributor instructions

**Unbreakable rules (owner, 2026-12-16):** (1) Empty-shell core: a component's core has no functions, not even basic ones; it only registers the element and renders host and slot. Every function (disabled, loading, variants, sizes, icons, keyboard...) lives in its own module, downloaded only when the page uses it. (2) Never heavier than Google (5 % margin): first load must be at most 5 % heavier than the Material Web equivalent (gzip -9 of an esbuild minified ESM bundle, CSS ignored; targets in #3882). (3) Reuse before you write: before creating any function, search the function catalog and the codebase; use or extend what exists, create only if nothing fits, share it between components and document it (what, who uses it, weight); duplicates are rejected (epic #3887). (4) Naming standard: one function per file under functions/<area>/<kebab-name>.ts, names are an approved verb + object in camelCase, full-word variables (booleans is/has/can, constants UPPER_SNAKE, private #), feature files named after their trigger prop, a one-line JSDoc on every function; public API names never change; CI checks new and changed code only. (7) Small files: a source file has at most 300 lines and a function at most 50, files are named after their purpose (grid-sort.ts, never grid-part2.ts), a file over the limit is split by purpose before any other work on it; CI enforces it with a baseline where existing oversize files and functions may only shrink and generated files are exempt. Full text: [CONTRIBUTING.md](CONTRIBUTING.md#unbreakable-rules-owner-2026-12-16).

Read README.md, docs/planning/foundation-policy.md, docs/planning/backlog-index.md and the relevant issue. Inspect existing PRs; PR #1 contains a complementary governance proposal.

README and analytics follow https://github.com/jmmana/.github/blob/main/STANDARD.md: the download
cards, the Downloads chart and the Built by section come from the `badges` branch, drawn every
hour by `.github/workflows/showcase.yml`. Change their look in jmmana/.github, not here.

- English for repository documentation, issues and commits.
- Apache 2.0, no premium tiers, no required telemetry or mandatory AI.
- Technology stack is decided in [ADR-001](https://github.com/jmmana/warui/issues/212) (accepted 2026-11-30): TypeScript strict; framework-free core in `@warlockcode/warui-core`; Lit Web Components in `@warlockcode/warui`; wrappers for React, Angular and Vue generated from the Custom Elements Manifest; Blazor wrapper `WarUI.Blazor` in C#. Changing the stack requires a new ADR.
- Implementation is approved for the foundation issues #213–#218, in dependency order. Component work is approved for every epic now: the WarButton pilot (#218) no longer gates other components, and the maintainer (jmmana) approves gate G4 for all component epics, so the "blocked until G4" and "no production code before G4" lines in epics no longer apply. Work from each epic's child issues, one PR per area.
- Publishing to npm, NuGet.org or PyPI requires release gate G6 (#175). Use dry runs only.
- Link changes to issues; record scope, acceptance criteria, dependencies, evidence and risks. Agents cannot approve gates.
- WarGrid minimum reference is UI-Grid (#40); independently author implementation and documentation.
- Every supported capability requires tested examples and live documentation (#41).
- Use branches and PRs; never fabricate benchmarks, tests or bugs. Auto-merge (`gh pr merge <n> --auto --squash`) is allowed on component PRs, as the maintainer decided: the required checks (`node`, `dotnet`, `contributors`) still gate it, so never merge with failing checks, never bypass branch protection and never push to `develop` or `main` directly.
- At handoff record actual validation, limitations and remaining tasks.

## Token and model policy (applies to Claude, Codex, Gemini, Kiro and any other coding agent)

Burning tokens on re-reading is a bug. Work in this order and spend the minimum that still meets the acceptance criteria.

1. **Start cheap.** Read this file, then only the issue you were given and the paths it names. Do not explore or re-read the whole repo, and do not re-read a file you just edited. If a `PLAN.md` or `PROGRESS.md` exists for your batch, read it first and do not redo what it records.
2. **Pick the cheapest model that can do the step well** and escalate only after two failed attempts at the same level (small → default → strongest):
   - **Small/fast model** (Claude Haiku, Gemini Flash, GPT mini): explore the repo and return paths plus a 5–10 line summary, classify the issue, run tests/lint/build and summarize only the failures, write the API reference when the API is already typed, mechanical edits (renames, imports, formatting, checklists).
   - **Default model** (Claude Sonnet, Gemini Pro, GPT standard): all implementation, core work included (component pilots, function extraction, features), the spec section, live demo and unit tests, fixing reported failures.
   - **Strongest model** (Claude Opus, Gemini Ultra/Deep Think, GPT high reasoning): only a short plan of a batch, a final review before a core (virtualization, selection, formula engine, grouping/pivot, row models, state, real-time collaboration), `P0` or shared public-API PR, and a step the default model failed twice. Never for long-running work.
   - **Top tier** (Claude Fable): never without the owner's explicit approval; only for review of security-sensitive code (expression parser without `eval`, HTML/rich-text sanitization, formula-injection guards, sandboxed scripts, AI/MCP permissions and prompt injection). Never for routine work.
   - **Always pass the model explicitly** when launching a sub-agent: one launched without a model, or as a fork, inherits the parent's (usually the most expensive) model. Unbreakable rule 5 in CONTRIBUTING.md; a local Claude Code hook denies such launches unless the prompt says `EXCEPCIÓN-MODELO: <reason>`.
3. **Classify before coding.** S = one isolated piece; M = several pieces or integration; L = core, performance, concurrency or security. Every size is implemented with the default model; L may get one short strongest-model plan, and P0 or shared public API gets one final strongest-model review.
4. **Give each sub-agent only what it needs**: the issue text plus the paths found by exploration. Never the whole repo or the conversation history. Sub-agents return short summaries (result, files changed, problems), never whole files or full logs. Run independent sub-agents in parallel when they share no files.
5. **Test narrowly.** Run only the tests affected by your change while working; run the full suite once at the end of a batch.
6. **One commit per issue**, with its ID (for example `GRID-A10-F30` or `DIVI-A01-F02`) in the message. Record one line per issue in `PROGRESS.md`: ID, status, model used, blockers.
7. **No narration.** Do not write step-by-step explanations between calls. At the end of a batch report only: issues finished, issues blocked and why, next batch.

Quality is not negotiable to save tokens: every acceptance criterion has at least one test, the issue's Accessibility section is met (ARIA roles, keyboard, announcements), anything AI-related is off by default, and no code is copied from commercial products.


## Progress table

The README has a table with every component, its planned features and how many are developed. A feature counts when its live example is in `apps/docs/src/examples/<folder>/`. **Run `pnpm progress` and commit the updated README.md in every PR that adds or removes a feature**; CI runs `pnpm progress:check` and fails when the table is stale.

## Shared files: never edit them

Component PRs must not touch `packages/components/src/index.ts`, `tools/wrapper-gen/select.ts` or the i18n `catalog.ts` and `es.ts`; they caused a conflict on every merge.
- Public exports: put them in `packages/components/src/components/<name>/exports.ts`. `tools/gen-barrels.mjs` collects them into a gitignored barrel (it runs before lint, typecheck, test and build, and on `pnpm install`).
- Translations: put `export const en` and `export const es` in `packages/core/src/i18n/messages/<name>.ts`; the same generator merges them.
- Grid PRs must not touch `packages/core/src/index.ts` or `packages/core/src/grid/README.md`. Exports go in `packages/core/src/grid/<area-or-feature>/exports.ts` or `grid/<feature>.exports.ts` (collected by the same generator); docs go in `grid/docs/<feature>.md`.
- Wrapper generation: add an empty file named after the tag, such as `tools/wrapper-gen/tags/war-chip`.

## Component weight rules (read before touching `packages/components`)
Optional functions never live in a component's core: they go in `<component>/features/*.ts`, declared with `defineFeatures` and loaded lazily; array and object defaults are fresh inline `[]`/`{}`; optional public methods are async. Search `base/`, `features/shared/` and `packages/core` before writing a helper, and never copy a function into a second component or leave a `features/` file nobody loads. Full rules in [CONTRIBUTING.md](CONTRIBUTING.md#component-weight-rules); CI runs `node scripts/check-components.mjs` (the duplicate baseline may only shrink).
