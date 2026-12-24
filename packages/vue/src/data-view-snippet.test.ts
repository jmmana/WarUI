/**
 * The Vue source of the data view docs (DATA-A14-F02) compiles with the Vue
 * compiler, type checks and, when run, draws a list with the options it stands for.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { WarDataView as ListElement } from '@warlockcode/warui';
import * as vue from 'vue';
import { compileScript, parse } from 'vue/compiler-sfc';
import '@warlockcode/warui/components/data-view/war-data-view';

// Paths as strings: in happy-dom the global URL is not the one Node's file functions take.
const HERE = dirname(fileURLToPath(import.meta.url));
const SNIPPETS = join(HERE, '../../../apps/docs/src/lib/data-view-snippets');
// In a folder git ignores; the compiled source imports the wrapper from there.
const BUILT = join(HERE, '../dist/fixture-tests');
const COMPILED = join(BUILT, 'data-view-snippet.compiled.js');

/** Type errors of a source, read as if it were a file of this package. */
function getTypeErrors(name: string, code: string): string[] {
  const path = join(HERE, name);
  const source = (part: string) => join(HERE, part);
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    jsx: ts.JsxEmit.ReactJSX,
    experimentalDecorators: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    paths: {
      '@warlockcode/warui-vue': [source('./index.ts')],
      '@warlockcode/warui-core': [source('../../core/src/index.ts')],
      '@warlockcode/warui': [source('../../components/dist/index.d.ts')],
    },
  };
  const host = ts.createCompilerHost(options);
  const exists = host.fileExists.bind(host);
  const read = host.readFile.bind(host);
  host.fileExists = (file) => file === path || exists(file);
  host.readFile = (file) => (file === path ? code : read(file));
  const program = ts.createProgram([path], options, host);
  return ts
    .getPreEmitDiagnostics(program, program.getSourceFile(path))
    .map((found) => ts.flattenDiagnosticMessageText(found.messageText, ' '));
}

/** Writes a source as a module that imports the wrapper, and imports it. */
async function loadCompiled(code: string): Promise<Record<string, unknown>> {
  const { outputText } = ts.transpileModule(code, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      experimentalDecorators: true,
    },
  });
  const module = outputText
    .replace(/(['"])@warlockcode\/warui\1/g, "'@warlockcode/warui/components/data-view/war-data-view'")
    .replace(/(['"])@warlockcode\/warui-vue\1/g, "'../../src/generated/WarDataView.js'");
  mkdirSync(BUILT, { recursive: true });
  writeFileSync(COMPILED, module);
  return (await import(/* @vite-ignore */ COMPILED)) as Record<string, unknown>;
}

/** The options the knobs of the written sources stand for. */
async function expectOptions(): Promise<void> {
  await vi.waitFor(
    () => {
      const list = document.querySelector('war-data-view') as unknown as ListElement;
      expect(list.data).toHaveLength(10);
      expect(list.layout).toBe('table');
      expect(list.density).toBe('compact');
      expect(list.selectionMode).toBe('multiple');
      expect(list.showRowHeader).toBe(false);
      expect(list.rowColumns.map((column) => column.field)).toEqual(['id', 'name', 'category', 'price', 'stock']);
    },
    { timeout: 5000 },
  );
}

describe('data-view Vue source', () => {
  const file = readFileSync(join(SNIPPETS, 'Example.vue'), 'utf8');
  const { descriptor, errors } = parse(file);
  const compiled = compileScript(descriptor, { id: 'data-view-example', inlineTemplate: true });

  it('compiles and type checks', () => {
    expect(errors).toEqual([]);
    expect(getTypeErrors('./__data-view-snippet__.ts', descriptor.scriptSetup!.content)).toEqual([]);
  }, 120_000);

  let example: vue.Component;

  // The cold import of the wrappers is slow on a busy machine; it is not the
  // drawing under test, so it has its own time.
  beforeAll(async () => {
    const exports = await loadCompiled(compiled.content);
    example = exports['default'] as vue.Component;
  }, 120_000);

  afterAll(() => rmSync(COMPILED, { force: true }));

  it('draws the list it stands for', async () => {
    const place = document.createElement('div');
    document.body.append(place);
    const app = vue.createApp(example);
    app.mount(place);
    await expectOptions();
    app.unmount();
    place.remove();
  });
});
