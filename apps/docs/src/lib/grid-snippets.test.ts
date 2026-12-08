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

afterEach(() => document.body.replaceChildren());

const helpers = /\b(mount\w*Demo|createCommandDemo)\b|_demo\/|(?<![.\w])demo\./;
/** Not rewritten yet. This list only shrinks. */
const pending = new Set<string>([
  'GRID-A08-F02',
  'GRID-A08-F03',
  'GRID-A08-F04',
  'GRID-A08-F05',
  'GRID-A08-F06',
  'GRID-A08-F07',
  'GRID-A08-F09',
  'GRID-A08-F11',
  'GRID-A08-F13',
  'GRID-A08-F14',
  'GRID-A08-F15',
  'GRID-A08-F16',
  'GRID-A08-F17',
  'GRID-A08-F18',
  'GRID-A08-F19',
  'GRID-A08-F20',
  'GRID-A08-F21',
  'GRID-A08-F22',
  'GRID-A08-F23',
  'GRID-A08-F24',
  'GRID-A08-F25',
  'GRID-A08-F26',
  'GRID-A08-F27',
  'GRID-A08-F28',
  'GRID-A08-F29',
  'GRID-A08-F30',
  'GRID-A08-F31',
  'GRID-A08-F32',
  'GRID-A08-F33',
  'GRID-A08-F34',
  'GRID-A08-F35',
  'GRID-A08-F36',
  'GRID-A08-F37',
  'GRID-A08-F38',
  'GRID-A08-F39',
  'GRID-A08-F40',
  'GRID-A08-F41',
  'GRID-A08-F42',
  'GRID-A09-F04',
  'GRID-A09-F21',
  'GRID-A10-F27',
  'GRID-A11-F24',
  'GRID-A14-F02',
  'GRID-A14-F03',
  'GRID-A14-F04',
  'GRID-A14-F06',
  'GRID-A14-F08',
  'GRID-A14-F10',
  'GRID-A14-F11',
  'GRID-A14-F13',
  'GRID-A14-F14',
  'GRID-A14-F15',
  'GRID-A14-F16',
  'GRID-A14-F17',
  'GRID-A14-F20',
  'GRID-A14-F21',
  'GRID-A14-F23',
  'GRID-A14-F24',
  'GRID-A14-F25',
  'GRID-A14-F26',
  'GRID-A14-F28',
  'GRID-A14-F29',
  'GRID-A14-F30',
  'GRID-A14-F31',
  'GRID-A14-F35',
  'GRID-A14-F36',
  'GRID-A14-F37',
  'GRID-A14-F38',
  'GRID-A14-F39',
  'GRID-A14-F40',
  'GRID-A14-F41',
  'GRID-A14-F42',
  'GRID-A14-F43',
  'GRID-A14-F44',
  'GRID-A14-F45',
  'GRID-A14-F46',
  'GRID-A14-F47',
  'GRID-A14-F48',
  'GRID-A14-F49',
  'GRID-A14-F50',
  'GRID-A14-F52',
  'GRID-A14-F53',
  'GRID-A14-F54',
  'GRID-A14-F56',
  'GRID-A14-F57',
  'GRID-A14-F58',
  'GRID-A14-F60',
  'GRID-A14-F61',
  'GRID-A14-F62',
  'GRID-A16-F17',
  'GRID-A16-F25',
  'GRID-A16-F26',
  'GRID-A17-F13',
  'GRID-A19-F22',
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
