// @vitest-environment node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { expect, it, vi } from 'vitest';
import { VERSION } from '../version.js';
import { createGrid, type GridApi } from './create-grid.js';
import { CapabilityMissingError } from './capabilities.js';

it('exposes the package version and closure-bound capability methods', () => {
  const packageVersion: unknown = JSON.parse(
    readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
  );
  const api = createGrid({ batching: 'sync', rows: [], columns: [] });
  expect(api.version).toBe(VERSION);
  expect(packageVersion).toMatchObject({ version: api.version });
  const {
    undo,
    hasCapability,
    getCapabilities,
  }: Pick<GridApi<object>, 'undo' | 'hasCapability' | 'getCapabilities'> = api;
  expect(hasCapability('history')).toBe(false);
  expect(getCapabilities()).toContain('row-model');
  expect(() => undo()).toThrow(CapabilityMissingError);
});

it('keeps duplicate providers registered independently', async () => {
  const api = createGrid({ batching: 'sync', rows: [], columns: [] });
  await api.attach({ render: () => undefined, measure: () => undefined });
  const first = vi.fn();
  const second = vi.fn();
  const releaseFirst = api.provideCapability({
    capability: 'history',
    undo: first,
  });
  const releaseSecond = api.provideCapability({
    capability: 'history',
    undo: second,
  });
  expect(
    api.getCapabilities().filter((entry) => entry === 'history'),
  ).toHaveLength(1);
  api.undo();
  expect(second).toHaveBeenCalledOnce();
  releaseSecond();
  api.undo();
  expect(first).toHaveBeenCalledOnce();
  releaseSecond();
  releaseFirst();
  expect(api.hasCapability('history')).toBe(false);
});

it('tracks the emitted WarGrid public declaration surface', () => {
  const source = fileURLToPath(new URL('./create-grid.ts', import.meta.url));
  const program = ts.createProgram([source], {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    declaration: true,
    emitDeclarationOnly: true,
    stripInternal: true,
    skipLibCheck: true,
  });
  const declarations = new Map<string, string>();
  const result = program.emit(undefined, (filename, content) => {
    const path = filename.replaceAll('\\', '/');
    if (!path.includes('/grid/') || !path.endsWith('.d.ts')) return;
    declarations.set(path.split('/').at(-1) ?? path, content.trim());
  });
  expect(result.emitSkipped).toBe(false);
  expect(declarations.get('create-grid.d.ts')).toContain(
    'export interface GridApi',
  );
  expect(
    Object.fromEntries(
      [...declarations].sort(([left], [right]) => left.localeCompare(right)),
    ),
  ).toMatchSnapshot();
  // Emitting declarations builds a TypeScript program; it is slow on a busy host.
}, 60_000);
