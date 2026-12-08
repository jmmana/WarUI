// @vitest-environment happy-dom
/**
 * The code shown on a Grid example page must be copyable into an application:
 * no docs-only helpers, and the rewritten snippets run as they are.
 */
import * as core from '@warlockcode/warui-core';
import ts from 'typescript';
import { afterEach, describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/grid/GRID-*.ts',
  { eager: true },
);
const examples = Object.values(modules).map((module) => module.default);
const runnable = examples.filter((example) =>
  example.sources.html.includes("querySelector<HTMLElement>('#app')"),
);

const run = async (source: string) => {
  const js = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      verbatimModuleSyntax: false,
    },
  }).outputText;
  const body = js
    .replace(
      /import\s*\{([^}]*)\}\s*from\s*'@warlockcode\/warui-core';/g,
      (_, names: string) => `const {${names.replace(/ as /g, ': ')}} = __core;`,
    )
    .replace(/^export \{\};$/m, '');
  const AsyncFunction = Object.getPrototypeOf(async () => {})
    .constructor as new (...args: string[]) => (core: unknown) => Promise<void>;
  await new AsyncFunction('__core', body)(core);
};

// happy-dom has no `Option` constructor; browsers do.
globalThis.Option ??= function Option(text: string, value: string) {
  return Object.assign(document.createElement('option'), {
    textContent: text,
    value,
  });
} as unknown as typeof Option;

afterEach(() => document.body.replaceChildren());

const helpers = /\b(mount\w*Demo|createCommandDemo)\b|_demo\/|(?<![.\w])demo\./;
/** Not rewritten yet. This list only shrinks. */
const pending = new Set<string>([
  'GRID-A09-F21',
  'GRID-A16-F17',
  'GRID-A16-F25',
  'GRID-A16-F26',
  'GRID-A17-F13',
  'GRID-A19-F22',
  'GRID-A20-F13',
]);

describe('Grid example snippets', () => {
  it('never shows a docs-only helper', () => {
    const offenders = examples
      .filter((example) =>
        Object.values(example.sources).some((code) => helpers.test(code)),
      )
      .map((example) => example.featureId)
      .filter((id) => !pending.has(id));
    expect(offenders).toEqual([]);
  });

  it.each(runnable.map((example) => [example.featureId, example] as const))(
    '%s runs on a clean page',
    async (id, example) => {
      document.body.innerHTML = '<div id="app"></div>';
      const errors: unknown[] = [];
      const onError = (event: ErrorEvent) => errors.push(event.error);
      window.addEventListener('error', onError);
      await run(example.sources.html);
      // The snippet's own controls must work too. A01-F29 closes its column
      // store from a button, so clicking every button in a row is not a use.
      if (id !== 'GRID-A01-F29')
        for (const button of document.querySelectorAll<HTMLButtonElement>(
          '#app > div button[type="button"]:not(war-grid *)',
        ))
          button.click();
      await new Promise((resolve) => setTimeout(resolve, 20));
      window.removeEventListener('error', onError);
      expect(errors).toEqual([]);
      expect(document.querySelector('war-grid [role$="grid"]')).not.toBeNull();
    },
  );
});
