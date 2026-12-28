import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs tool without declarations
import * as lib from './lib.mjs';
// @ts-expect-error plain .mjs tool without declarations
import * as run from './run.mjs';

const C = 'packages/components/src/components';

function makeRoot(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'e2e-scope-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const root = makeRoot({
  [`${C}/time/war-time.ts`]:
    "interface HTMLElementTagNameMap { 'war-time': WarTime; 'war-time-column': WarTimeColumn }",
  [`${C}/time/features/modal.ts`]: 'export const modal = 1;',
  [`${C}/date/war-date.ts`]: "import '../time/war-time.js';",
  [`${C}/dialog/war-dialog.ts`]:
    "const load = () => import('../date/war-date.js');",
  [`${C}/badge/war-badge.ts`]: "import type { X } from '../time/war-time.js';",
  [`${C}/button/war-button.ts`]: 'export class WarButton {}',
  [`${C}/button-group/war-button-group.ts`]: 'export class WarButtonGroup {}',
  'packages/components/src/controllers/focus.ts': 'export const focus = 1;',
  [`${C}/toast/war-toast.ts`]: "export * from '../../controllers/focus.js';",
  'e2e/war-time-keyboard.spec.ts': 'test();',
  'e2e/columns.spec.ts': "page.locator('war-time-column');",
  'e2e/helped.spec.ts': "import { open } from './app.js';",
  'e2e/app.ts': "await page.goto('/e2e/fixtures/date.html');",
  'e2e/fixtures/date.html': '<war-date></war-date>',
  'e2e/docs-page.spec.ts': "await page.goto('/components/toast/variants/');",
  'e2e/war-button.spec.ts': 'war-button',
  'e2e/war-button-group.spec.ts': "page.locator('war-button-group')",
  'e2e/ssr.spec.ts': 'test();',
  [`${C}/gauge/war-gauge.ts`]: 'export class WarGauge {}',
  'packages/components/src/functions/lonely.ts': 'export const lonely = 1;',
});

const select = (changed: string[], selected: string[] = []) =>
  lib.selectSpecs(root, changed, selected);

describe('e2e scope', () => {
  it('reaches the components that import a changed one, not those that import its types', () => {
    expect(select([`${C}/time/features/modal.ts`]).components).toEqual([
      'time',
    ]);
    expect(select([`${C}/time/war-time.ts`]).components).toEqual([
      'date',
      'dialog',
      'time',
    ]);
  });

  it('reaches a component through library code outside the component folders', () => {
    expect(
      select(['packages/components/src/controllers/focus.ts']).components,
    ).toEqual(['toast']);
  });

  it('takes specs by file name, tag, helper page and docs path', () => {
    expect(select([`${C}/time/war-time.ts`]).files).toEqual([
      'e2e/columns.spec.ts',
      'e2e/helped.spec.ts',
      'e2e/ssr.spec.ts',
      'e2e/war-time-keyboard.spec.ts',
    ]);
    expect(select([`${C}/toast/war-toast.ts`]).files).toEqual([
      'e2e/docs-page.spec.ts',
      'e2e/ssr.spec.ts',
    ]);
    expect(select(['apps/docs/src/examples/toast/A.ts']).files).toEqual([
      'e2e/docs-page.spec.ts',
      'e2e/ssr.spec.ts',
    ]);
  });

  it('does not take a component for one whose name starts with it', () => {
    expect(select([`${C}/button/war-button.ts`]).files).toEqual([
      'e2e/ssr.spec.ts',
      'e2e/war-button.spec.ts',
    ]);
  });

  it('runs the specs that load many components for one that no spec names, and for wrappers', () => {
    expect(select([`${C}/gauge/war-gauge.ts`]).files).toEqual([
      'e2e/ssr.spec.ts',
    ]);
    expect(select(['packages/react/src/generated/WarGauge.tsx']).files).toEqual(
      ['e2e/ssr.spec.ts'],
    );
  });

  it('runs the specs that read a changed helper or fixture page', () => {
    expect(select(['e2e/fixtures/date.html'])).toMatchObject({
      files: ['e2e/helped.spec.ts'],
      isEverything: false,
    });
  });

  it('runs everything for a file it cannot map', () => {
    for (const file of [
      'packages/components/src/functions/lonely.ts',
      'e2e/vite.e2e.config.ts',
    ]) {
      expect(select([file])).toMatchObject({
        unmapped: [file],
        isEverything: true,
      });
    }
  });

  it('keeps what Playwright selected, and ignores tests of the library', () => {
    expect(
      select([`${C}/button/war-button.test.ts`], ['e2e/columns.spec.ts']).files,
    ).toEqual(['e2e/columns.spec.ts']);
  });

  it('runs everything when the list is over half of the suite', () => {
    const all = lib.readSpecs(root).map((spec: { file: string }) => spec.file);
    const half = Math.floor(all.length / 2);
    expect(select([], all.slice(0, half)).isEverything).toBe(false);
    expect(select([], all.slice(0, half + 1)).isEverything).toBe(true);
  });

  it('builds the run: everything, nothing, or a list that may leave a shard empty', () => {
    const passed = ['--shard=2/2'];
    expect(run.formatRunArguments(passed, undefined)).toEqual([
      'test',
      '--shard=2/2',
    ]);
    expect(
      run.formatRunArguments(passed, {
        files: ['e2e/a.spec.ts'],
        isEverything: true,
      }),
    ).toEqual(['test', '--shard=2/2']);
    expect(
      run.formatRunArguments(passed, { files: [], isEverything: false }),
    ).toBeUndefined();
    const args = run.formatRunArguments(passed, {
      files: ['e2e/a.spec.ts'],
      isEverything: false,
    });
    expect(args).toEqual([
      'test',
      '--shard=2/2',
      '--pass-with-no-tests',
      '/e2e/a\\.spec\\.ts$',
    ]);
    expect(new RegExp(args[3]).test('/repo/e2e/a.spec.ts')).toBe(true);
    expect(new RegExp(args[3]).test('/repo/e2e/aXspec.ts')).toBe(false);
  });

  it('reads the files of the Playwright list', () => {
    expect(run.parseListed('{"suites":[{"file":"a.spec.ts"}]}')).toEqual([
      'e2e/a.spec.ts',
    ]);
  });
});
