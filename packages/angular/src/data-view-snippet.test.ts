/**
 * The Angular source of the data view docs (DATA-A14-F02) type checks and, when
 * run, draws a list with the options it stands for.
 */
import '@angular/compiler';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as core from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import ts from 'typescript';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { WarDataView as ListElement } from '@warlockcode/warui';
import * as wrappers from '@warui/angular-test-entry';
import '@warlockcode/warui/components/data-view/war-data-view';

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
      '@warlockcode/warui-angular': [source('./index.ts')],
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

describe('data-view Angular source', () => {
  const code = readFileSync(join(SNIPPETS, 'example.component.ts'), 'utf8');

  beforeAll(() => {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  });

  it('type checks', () => {
    expect(getTypeErrors('./__data-view-snippet__.ts', code)).toEqual([]);
  }, 120_000);

  it('draws the list it stands for', async () => {
    const { ExampleComponent } = run(code, {
      '@angular/core': core,
      '@warlockcode/warui-angular': wrappers,
    });
    const fixture = TestBed.createComponent(ExampleComponent as core.Type<unknown>);
    document.body.append(fixture.nativeElement as Node);
    fixture.detectChanges();
    await expectOptions();
    fixture.destroy();
  });
});
