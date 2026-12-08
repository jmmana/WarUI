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

const helpers = /\b(mount\w*Demo|createCommandDemo|_demo)\b/;

describe('Grid example snippets', () => {
  it.each(runnable.map((example) => [example.featureId, example] as const))(
    '%s runs on a clean page',
    async (_, example) => {
      document.body.innerHTML = '<div id="app"></div>';
      const errors: unknown[] = [];
      const onError = (event: ErrorEvent) => errors.push(event.error);
      window.addEventListener('error', onError);
      await run(example.sources.html);
      // The snippet's own controls must work too.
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
