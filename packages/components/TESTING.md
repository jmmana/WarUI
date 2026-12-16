# Shared test infrastructure

Three reusable pieces for component features that need more than a plain
happy-dom test. None of them ships in the package.

## 1. SSR / Declarative Shadow DOM helper

`src/test-support/ssr-test.ts` renders any registered element to an HTML string
with `@lit-labs/ssr`, mounts that string in happy-dom and lets you assert before
and after hydration.

| Helper                             | Behaviour                                                      |
| ---------------------------------- | -------------------------------------------------------------- |
| `renderToString(spec or template)` | HTML string with `<template shadowrootmode>`                   |
| `mountServerHtml(markup, tag)`     | Parses the string into the document, returns the element       |
| `shadowMarkup(markup)`             | The shadow-root HTML from the server string                    |
| `hydrate(spec)`                    | Render, mount, await `updateComplete`; also returns the markup |

```ts
import '../components/button/war-button.js';
import { hydrate } from '../test-support/ssr-test.js';

const { element, markup, dispose } = await hydrate({
  tag: 'war-button',
  attributes: { variant: 'solid' },
  children: 'Save',
});
expect(markup).toContain('shadowroot');
expect(element.textContent).toContain('Save');
dispose();
```

Importing the helper also loads `src/ssr.ts`, which patches the DOM members the
Lit server shim lacks. Examples: `src/test-support/ssr-test.test.ts`.

## 2. Bundle-size budget

`pnpm bundle-budget` builds every `src/components/<name>/war-<name>.ts` with
Vite (rolldown) with code splitting, minifies it and prints a table with its
first-load gzip size (entry chunk plus its static imports; lazy `import()`
chunks are not counted and the full component has no limit). It exits non-zero
when a component is over its budget in `tools/bundle-budget/budgets.json` or
has none. Options: `--only=button,tabs`, and `--seed` to (re)write budgets as
current first-load gzip size + 5 %. A new component needs a `--seed --only=<name>` run;
raising an existing budget needs a reviewed edit of the JSON.
Tests: `tools/bundle-budget/measure.test.ts` (`vitest --project tools`).

## 3. `*TestKit` pattern

A kit is a plain object of async actions that take the element you created, use
only its public surface and resolve after `updateComplete` (see
`warTabsTestUtils`). Build one with `src/test-support/test-kit.ts`:

```ts
export const warFooTestKit = defineTestKit<
  WarFoo,
  {
    open: (el: WarFoo) => void;
    type: (el: WarFoo, text: string) => void;
  }
>({
  open: (el) => part<HTMLButtonElement>(el, '.trigger').click(),
  type: (el, text) => {
    el.value = text;
  },
});
```

Export it from `<component>/testing.ts` as `war<Name>TestKit`; add it to
`src/testing.ts` when it should be public. Helpers: `mountElement`, `settle`,
`part`, `parts`, `recordEvents`, `defineTestKit`. Examples:
`src/test-support/test-kit.test.ts`.
