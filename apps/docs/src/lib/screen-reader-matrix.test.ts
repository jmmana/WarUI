import { afterEach, expect, test, vi } from 'vitest';
import schema from '../data/screen-reader-matrix.schema.json';
import data from '../data/screen-reader-matrix.json';
import example from '../examples/document-viewer/DOCU-A19-F28.js';
import { findSchemaErrors, type JsonSchema } from './json-schema-check.js';
import {
  createMatrixRows,
  screenReaderMatrix as matrix,
  selectMatrixRows,
} from './screen-reader-matrix.js';
import { getExposedText } from './screen-reader-matrix-script.js';

afterEach(() => document.body.replaceChildren());

const rows = createMatrixRows(matrix);
const byScreenReader = { column: 'screenReader', descending: false } as const;

test('the data file follows its schema', () => {
  expect(findSchemaErrors(data, schema as JsonSchema)).toEqual([]);
});

test('the schema check refuses broken data', () => {
  const broken = {
    ...data,
    results: [{ combination: 'nvda-firefox', status: 'untested', extra: 1 }],
  };
  const errors = findSchemaErrors(broken, schema as JsonSchema);
  expect(errors).toContain('$.results[0].date: missing');
  expect(errors).toContain('$.results[0].status: not an allowed value');
  expect(errors).toContain('$.results[0].extra: unknown');
});

test('ids are unique and every reference exists', () => {
  const unique = (ids: string[]) => new Set(ids).size === ids.length;
  const procedures = matrix.procedures.map((p) => p.id);
  const combinations = matrix.combinations.map((c) => c.id);
  const features = matrix.features.map((f) => f.id);
  expect([procedures, combinations, features].every(unique)).toBe(true);
  for (const procedure of matrix.procedures)
    expect(features).toContain(procedure.feature);
  for (const result of matrix.results) {
    expect(procedures).toContain(result.procedure);
    expect(combinations).toContain(result.combination);
  }
});

test('lists F01 to F27 and scripts exactly the assistive ones the viewer has', () => {
  expect(matrix.features.map((f) => f.id)).toEqual(
    Array.from(
      { length: 27 },
      (_, i) => `DOCU-A19-F${String(i + 1).padStart(2, '0')}`,
    ),
  );
  const wanted = matrix.features
    .filter((f) => f.inViewer !== 'no' && f.assistiveImpact)
    .map((f) => f.id);
  expect(matrix.procedures.map((p) => p.feature).sort()).toEqual(wanted.sort());
});

test('has the eight screen reader pairs and both environments, untested without a result', () => {
  const count = (kind: string) =>
    matrix.combinations.filter((c) => c.kind === kind).length;
  expect(count('screen-reader')).toBe(8);
  expect(count('forced-colors')).toBe(1);
  expect(count('reduced-motion')).toBe(1);
  const scripts = matrix.procedures.filter(
    (p) => p.appliesTo === 'screen-reader',
  ).length;
  expect(
    rows.filter((r) => r.combination.kind === 'screen-reader'),
  ).toHaveLength(8 * scripts);
  for (const row of rows)
    expect(row.status).toBe(row.result?.status ?? 'untested');
});

test('filters and sorts the rows', () => {
  const shown = selectMatrixRows(
    rows,
    { screenReader: 'NVDA', browser: 'Firefox' },
    { column: 'feature', descending: true },
  );
  expect(shown.map((r) => r.procedure.feature.slice(-3))).toEqual([
    'F26',
    'F08',
    'F01',
  ]);
  expect(
    selectMatrixRows(rows, { status: 'pass' }, byScreenReader),
  ).toHaveLength(rows.filter((r) => r.status === 'pass').length);
});

async function mount() {
  const target = document.body.appendChild(document.createElement('div'));
  await example.render(target, {});
  const viewer = target.querySelector('war-document-viewer')!;
  await vi.waitFor(() =>
    expect(viewer.shadowRoot?.querySelector('.page-text')).not.toBeNull(),
  );
  return { target, viewer };
}

test('the table names itself, sorts with aria-sort and expands a row', async () => {
  const { target } = await mount();
  expect(target.querySelector('caption')?.textContent).toContain('results');
  expect(target.querySelectorAll('thead th[scope="col"]')).toHaveLength(6);
  const status = target.querySelectorAll<HTMLButtonElement>('thead button')[4]!;
  status.click();
  expect(status.parentElement?.getAttribute('aria-sort')).toBe('ascending');
  status.click();
  expect(status.parentElement?.getAttribute('aria-sort')).toBe('descending');
  const select = target.querySelector<HTMLSelectElement>(
    'select[name="screenReader"]',
  )!;
  select.value = 'Orca';
  select.dispatchEvent(new Event('change'));
  expect(target.querySelectorAll('tbody tr')).toHaveLength(3);
  target.querySelector<HTMLButtonElement>('tbody button')!.click();
  const details = target.querySelector('[data-details]')!;
  expect(details.textContent).toContain('Last verified: never');
  expect(details.textContent).toContain('Expected:');
});

test('the guided script outlines the viewer part and logs what it exposes', async () => {
  const { target, viewer } = await mount();
  const open = (title: string) =>
    [...target.querySelectorAll<HTMLButtonElement>('tbody th button')]
      .find((button) => button.textContent === title)!
      .click();
  const log = () => target.querySelector('[data-role="script-log"]')!;
  const run = () =>
    target
      .querySelector<HTMLButtonElement>('[data-details] td > button')!
      .click();
  open('Jump to a page region');
  run();
  await vi.waitFor(() => expect(log().children).toHaveLength(1));
  open('Jump to a page region');
  open('Read the text of a page');
  run();
  await vi.waitFor(() =>
    expect(log().textContent).toContain('Open the sample text document.'),
  );
  const frame = viewer.shadowRoot!.querySelector<HTMLElement>('.page-frame')!;
  await vi.waitFor(() =>
    expect(frame.getAttribute('style')).toContain('outline'),
  );
  expect(log().textContent).toContain('Page 1 of 1');
});

test('the availability notes match the real viewer', async () => {
  const { viewer } = await mount();
  const root = viewer.shadowRoot!;
  expect(root.querySelector('.page-frame')?.getAttribute('role')).toBe(
    'region',
  );
  expect(root.querySelector('[role="toolbar"], [role="search"]')).toBeNull();
  expect(root.querySelector('[role="tree"], [role="listbox"]')).toBeNull();
  // F08: the text of a text page is not hidden from assistive technology.
  expect(getExposedText(root.querySelector('.page-text'))).toContain(
    'Second line of the page.',
  );
});

test('the page says when rows are checked again and how to submit a result', async () => {
  const { target } = await mount();
  const headings = [...target.querySelectorAll('h4')].map((h) => h.textContent);
  expect(headings).toEqual([
    'When rows are checked again',
    'How to submit a result',
  ]);
  expect(target.textContent).toContain('next minor release of the viewer');
  expect(target.textContent).toContain('open a pull request');
});
