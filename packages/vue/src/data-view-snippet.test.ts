/**
 * The Vue source of the data view docs (DATA-A14-F02) compiles with the Vue
 * compiler, type checks and, when run, draws a list with the options it stands for.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import type { WarDataView as ListElement } from '@warlockcode/warui';
import * as vue from 'vue';
import { compileScript, parse } from 'vue/compiler-sfc';
import '@warlockcode/warui/components/data-view/war-data-view';
import { WarDataView } from './generated/WarDataView.js';

// Paths as strings: in happy-dom the global URL is not the one Node's file functions take.
const HERE = dirname(fileURLToPath(import.meta.url));
const SNIPPETS = join(HERE, '../../../apps/docs/src/lib/data-view-snippets');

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

/** Runs a source as CommonJS, its imports answered by `modules`. */
function run(code: string, modules: Record<string, unknown>): Record<string, unknown> {
  const { outputText } = ts.transpileModule(code, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      experimentalDecorators: true,
    },
  });
  const exports: Record<string, unknown> = {};
  const load = (name: string): unknown => {
    if (!(name in modules)) throw new Error(`no module ${name}`);
    return modules[name];
  };
  new Function('require', 'exports', outputText)(load, exports);
  return exports;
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

  it('draws the list it stands for', async () => {
    const exports = run(compiled.content, {
      vue,
      '@warlockcode/warui': {},
      '@warlockcode/warui-vue': { WarDataView },
    });
    const place = document.createElement('div');
    document.body.append(place);
    const app = vue.createApp(exports['default'] as vue.Component);
    app.mount(place);
    await expectOptions();
    app.unmount();
    place.remove();
  });
});
