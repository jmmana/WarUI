# Contributing to WarUI

Thanks for helping build a truly free UI suite. Read [AGENTS.md](AGENTS.md) first: it applies to people and AI assistants alike.

## Quick start
```bash
corepack enable && pnpm install
pnpm test          # unit tests
pnpm --filter docs dev   # live portal on localhost
```

## How work is organised
- Each component has an **epic** and one **child issue per capability area**. Every feature is one live example on the portal.
- Pick an issue, comment that you are taking it, and open **one PR per area**.
- Every feature needs: the implementation, unit tests, a live example and an API note.
- The `node`, `dotnet` and `contributors` checks must be green. We squash merge.

## Rules that never change
- No premium tier, no mandatory telemetry, no mandatory AI.
- Accessibility (keyboard, screen reader, RTL) is part of "done".
- Write everything in your own words. Do not copy third-party code or docs.
- Commit with your real name and GitHub email. Generic `noreply` addresses are rejected by CI.

New here? Look for [`good first issue`](https://github.com/jmmana/warui/labels/good%20first%20issue).

## Unbreakable rules (owner, 2026-12-16)

> "NINGÚN COMPONENTE PUEDE TENER UNA FUNCIÓN INTERNA NI BÁSICA, ES UN COCO VACÍO Y SOLO CUANDO USA UNA FUNCIÓN LA BAJA, Y NO PUEDE PESAR MÁS QUE LOS COMPONENTES DE GOOGLE, COMO REGLA IGUAL O MENOS." (owner, 2026-12-16)

1. **Empty-shell core.** A component's core contains no functions, not even basic ones. It only registers the element and renders its host and slot. Every function, including basic ones (disabled, loading, variants, sizes, icons, keyboard and so on), lives in its own module and is downloaded only when the page actually uses it.
2. **Never heavier than Google (5 % margin).** A component's first load must weigh at most 5 % more than Google's equivalent Material Web component. The margin is a percentage so that it is fair to large components (owner, 2026-12-16; the button was accepted at 14,875 B against Google's 14,402 B, 3.3 % over).
   - Measurement: gzip -9 of an esbuild `--bundle --minify --format=esm` bundle, with CSS imports ignored, of what the page downloads when it uses the component with no functions enabled. Each function is also measured on its own.
   - Where Google has no equivalent, the reference is the lightest of Shoelace and Fluent UI web components for the same control. Where none of them has it, the owner sets the reference explicitly. The same 5 % margin applies to every reference.
   - The targets are tracked in #3882.
3. **Reuse before you write.** Before creating ANY function, search for an existing one that already does the job: first the function catalog, then the codebase (`packages/components/src`, `packages/core`, `base/`, `controllers/`).
   - If one exists, use it.
   - If one almost fits, extend it, without breaking its other users.
   - Only if nothing does the job, create a new one. Put it in the shared location when it is not specific to one component, and add it to the catalog with a one-line description, the components that use it, and its weight.
   - Functions are shared between components. A "name" function used by almost every form control, or a "success icon" used by many components, lives once, in one place, and is documented: what it does, who uses it, and its weight.
   - A PR that adds a function duplicating the job of an existing one is rejected, even if the code is written differently.
   - Every PR that adds functions must state in its description what was searched and why nothing existing fit.
   - Until the generated catalog exists, the search is done by hand. The `scripts/component-checks/duplicates.mjs` guard already rejects exact copies (70 tokens or more); the catalog check will extend this to same-purpose functions.
   - The plan is tracked in epic #3887 (WarBrain).
   - Owner, 2026-12-16: "QUE SEA REGLA QUE ANTES DE CREAR UNA FUNCIÓN DEBEMOS MIRAR QUE NO EXISTA, PORQUE SI NO, JODIDOS."

4. **Naming standard: every function has one shape.** Owner, 2026-12-16: "Si es la regla 4, aprobado".
   - **One function per file, by area, for shared functions.** Path: `packages/components/src/functions/<area>/<kebab-name>.ts` (the final location of `functions/` is decided by the function-catalog work, epic #3887). The file name is the function name in kebab-case: `functions/icon/render-status-icon.ts` exports `renderStatusIcon`. Areas: `form`, `icon`, `keyboard`, `popup`, `intl`, `theme`, `layout`, `data`, `a11y`, `events`, `dom`, `misc`.
   - **Function names are an approved verb plus an object, in camelCase.** Approved verbs: `render`, `get`, `set`, `handle`, `format`, `parse`, `load`, `create`, `update`, `apply`, `resolve`, `sync`, `emit`, `measure`, `toggle`, `open`, `close`, `focus`, `compute`, plus `is`/`has`/`can` for booleans. Event handlers are `handle<Event>`. Lit and custom-element lifecycle and platform callbacks are exempt (`connectedCallback`, `disconnectedCallback`, `attributeChangedCallback`, `formResetCallback`, `formDisabledCallback`, `formStateRestoreCallback`, `formAssociatedCallback`, `willUpdate`, `update`, `updated`, `firstUpdated`, `render`, `shouldUpdate`, `getUpdateComplete`, `scheduleUpdate`, `performUpdate`, `createRenderRoot`, `constructor`, `toString`, `toJSON`, `handleEvent`).
   - **Variables use full words, no abbreviations.** Booleans start with `is`, `has` or `can`. Module-level constants are `UPPER_SNAKE`. Private members use `#`.
   - **Component feature files are named after the prop or attribute that triggers them**, in kebab-case: `<war-button loading>` maps to `components/button/features/loading.ts`. The bundler plugin WarBrain (#3887) relies on this.
   - **Every function has a one-line JSDoc** saying what it does. The function catalog is generated from it.
   - **Public API names never change because of this rule**: reactive properties, attributes, events, CSS parts and properties, and public methods. The rule applies to internal names.
   - **Enforcement.** CI (`scripts/component-checks/naming.mjs`) rejects new or changed code that breaks the rule. Existing code is renamed when it is extracted or touched, not in a big-bang change.

5. **Cheap models for agents.** Owner, 2026-12-16: "Debemos crear una regla para que los agentes no usen Opus o Fable o cualquier modelo caro si no es necesario, porque gastaremos tokens valiosos en tareas que pueden hacer otros."
   - **Haiku** (or the small model of any other tool): explore, search, run tests, lint and checks, mechanical edits (renames, moves, imports, JSDoc).
   - **Sonnet** (or the default model): all implementation, including core work, component pilots and function extraction.
   - **Opus** (or the strongest model): only a short plan, a final review before a core or public-API PR, or a step that Sonnet failed twice. Never for long-running work.
   - **Fable** (top tier): never without the owner's explicit approval; reserved for security review.
   - **Always pass the model explicitly** when launching a sub-agent. An agent launched without one, or as a fork, inherits the parent's model, which is usually the most expensive one.
   - **Enforcement.** A local Claude Code `PreToolUse` hook on the Agent tool denies a launch without `model`, with `opus` or `fable`, or with `subagent_type: "fork"`, unless the prompt carries `EXCEPCIÓN-MODELO: <reason>`. The same policy applies to Codex, Gemini, Kiro and any other agent (see "Token and model policy" in AGENTS.md).

7. **Small files.** Owner, 2026-12-16: "si, apruebo la regla 7". No file may be so large that an AI cannot read it, so big files are split into helper files named by purpose.
   - **Limits.** A source file has at most **300 lines** and a function at most **50 lines**.
   - **Names.** Files are named after their purpose (`grid-sort.ts`, `slider-keyboard.ts`), never numbered (`grid-part2.ts`, `grid-functions-01.ts`).
   - **Split first.** A file over the limit is split by purpose before any other work on it, function extraction included.
   - **Enforcement.** `scripts/check-components.mjs` runs `tools/file-size/run.mjs` in CI, on every `.ts`, `.mjs` and `.js` file under `packages/*/src`, `tools/` and `scripts/`, tests included. New files and new functions must fit. Files and functions already over the limit are listed in `tools/file-size/baseline.json` and may only shrink: `node tools/file-size/run.mjs --update-baseline` lowers or removes entries, never raises or adds.
   - **Exempt:** `*.generated.ts`, `*.d.ts`, `dist/`, `node_modules/` and files whose first lines say they are generated (listed in `tools/file-size/lib.mjs`, `EXEMPT`).

8. **One core mould.** Owner, 2026-12-19: every component core has the same shape, the one of `packages/components/src/components/button/war-button.ts`. A core contains only:
   - the static properties (`features`, `featureIndex`, `featureTriggers`, `properties`) and the declared fields (`declare`);
   - the defaults, set in the constructor, ending with `setFeatureDefaults(this)` when the component has a lazy index;
   - one `defineFeatures` list, with fresh inline defaults (`[]`, `{}`);
   - stub methods that only hand the work to a feature (`this.feature(...)`, `loadFeature(...)`);
   - `render()` that renders the host and the slot, or calls `renderFeature(...)`;
   - documented exceptions: a member that cannot be lazy carries an `@exception` JSDoc tag and is listed under "Core exceptions" in the component README.

   Nothing else lives in a core. Minimal example, taken from the button:

   ```ts
   export class WarButton extends WarElement {
     /** Every function lives in `feature-index.ts`; it downloads when a trigger fires. */
     static override features = defineFeatures({});
     /** @exception The one-line loader that reaches the lazy feature index. */
     static override featureIndex = () => import('./feature-index.js');
     static override featureTriggers = { events: ['war-click'], context: '[dir]' };
     static override properties = { variant: { reflect: true } };
     declare variant: string;

     constructor() {
       super();
       this.variant = 'solid';
     }

     override render() {
       return html`<button>${this.renderFeature('loading')}<slot></slot></button>`;
     }
   }
   defineWarElement('button', WarButton);
   ```

9. **The core can only shrink (CI ratchet).** Owner, 2026-12-19. `tools/core-shell/run.mjs` counts, per component, the own-logic functions that download with the first load: the core file (the one calling `defineWarElement('<name>'`) plus its static value imports (local files, `functions/`, `@warlockcode/warui-core/...`; `base/` excluded; `import type` is erased). Each function is a stub, a documented `@exception` or own logic, as defined in rule 8.
   - **Baseline.** `tools/core-shell/baseline.json` holds the own-logic count of every component that has any. A component may not go above its number, and a component missing from the baseline may have none.
   - **Lower it.** `node tools/core-shell/run.mjs --update-baseline` only lowers or removes entries. Nobody can raise the baseline, same as rule 7.
   - **Enforcement.** CI runs `node tools/core-shell/run.mjs` in the lint job, right after `scripts/check-components.mjs`.

10. **Weight can only go down (CI ratchet).** Owner, 2026-12-19. The budgets in `tools/bundle-budget/budgets.json` are the measured first load plus 5 %. A budget may never sit above `ceil(measured first load x 1.05)`: when a component gets lighter, its budget is lowered with it.
   - **Check.** `node tools/bundle-budget/measure.mjs --ratchet` fails with `lower <name> to <n>` for every component whose budget is higher than that number.
   - **Lower it.** `node tools/bundle-budget/measure.mjs --ratchet --update` only lowers budgets, never raises or adds them. `--seed` is for first budgets only.
   - **Enforcement.** CI runs the check in the build job, next to the bundle size step.

11. **Done means five greens.** Owner, 2026-12-19. A component counts as done only when all five are green:
   1. **Tests:** every test passes and line coverage is at least 75 % (Google scale 60 / 75 / 90).
   2. **Rule 7:** every file at most 300 lines and every function at most 50 lines.
   3. **Weight:** first load at most the market reference x 1.05 (rule 2).
   4. **Core:** 0 own-logic functions in the core (rules 1 and 8).
   5. **Complete:** docs page, manifest, and the React, Angular and Vue wrappers.

   "Already exists" or "partly done" is not done; the status page shows five green marks per component.

These rules are unbreakable and override anything less strict in the "Component weight rules" section below.

## Component weight rules

The unbreakable rules above override anything less strict in this section.
Every component stays light: a small core, and each optional feature in its own file that loads only when used. These rules bind people and AIs alike, and CI enforces them.

1. **Core vs feature.** The core holds what every use of the component needs. Anything optional (export, persistence, keyboard shortcuts, announcements, extra modes, testing hooks) lives in `<component>/features/<name>.ts` and is declared, never imported statically:
   ```ts
   static features = defineFeatures({
     persist: { props: { storageKey: '', items: [] }, load: () => import('./features/persist.js') },
   });
   ```
   A feature loads when one of its props differs from the declared default, or on demand through `loadFeature(host, 'persist')`. `<component>/full.ts` loads all of them at once; a subclass spreads `{ ...Parent.features }`. Every public method or getter that belongs to a feature is async (`async getRows(): Promise<Row[]>`): the feature may not be loaded yet.
2. **Fresh defaults.** Write array and object defaults inline (`[]`, `{}`), so every instance gets its own. Never a shared constant, never `Object.freeze(...)`; the declared default must equal what the constructor sets.
3. **No copies.** Before writing a helper, search `packages/components/src/base/`, `packages/components/src/features/shared/` and `packages/core`. Shared logic goes in a shared module and is imported; never paste it into a second component. No optional code outside the pattern: a `features/` file nothing loads is dead weight.
4. **Checks (run them before you push).**
   ```bash
   node_modules/.bin/tsc -b packages/core packages/themes packages/components
   node scripts/check-components.mjs                          # lazy leaks, undeclared features, orphan files, duplicates, defaults
   node --test scripts/component-checks/component-checks.test.mjs   # tests of the checks themselves
   ```
   `pnpm run check:components` runs both. The same step runs in the CI `lint` job. `scripts/component-checks/duplicates-baseline.json` lists violations that already existed (duplicate function bodies of 70+ tokens in different files, orphan files, `features/` folders without `static features`). **The baseline may only shrink**: never add to it; fix the code. When you remove a duplicate, run `node scripts/check-components.mjs --shrink-baseline` and commit the smaller file; CI fails on a baseline entry that no longer applies.
