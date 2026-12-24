import { afterEach, describe, expect, it } from 'vitest';
import {
  createGrid,
  getEditor,
  getRoot,
  getRow,
  setEditorValue,
} from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

interface Service {
  name: string;
  timeout: number;
  limit: number;
}

const services = (): Service[] => [
  { name: 'api', timeout: 10, limit: 200 },
  { name: 'db', timeout: 20, limit: 60 },
  { name: 'web', timeout: 30, limit: 300 },
];

const descriptors = {
  name: {},
  limit: { type: 'number', hidden: true },
  timeout: {
    type: 'number',
    constraints: (service: Service) => ({ max: service.limit }),
  },
};

const getValues = (grid: { objects?: readonly object[] }) =>
  (grid.objects as readonly Service[]).map((one) => one.timeout);

describe('war-property-grid validation of several objects', () => {
  it('PROP-A12-F27 blocks the write and says which objects refuse it', async () => {
    const grid = await createGrid({ objects: services(), descriptors });
    const error = () => getRow(grid, 'timeout').querySelector('[part="error"]');
    expect(error()).toBeNull();
    await setEditorValue(grid, getEditor(grid, 'timeout'), '120');
    expect(error()!.textContent).toContain('1 of 3 objects');
    expect(getRow(grid, 'timeout').textContent).toContain('db:');
    expect(getValues(grid)).toEqual([10, 20, 30]);
  });

  it('PROP-A12-F27 keeps the list when the current values are equal', async () => {
    const same = services().map((one) => ({ ...one, timeout: 10 }));
    const grid = await createGrid({ objects: same, descriptors });
    await setEditorValue(grid, getEditor(grid, 'timeout'), '120');
    grid.requestUpdate();
    await grid.updateComplete;
    const row = getRow(grid, 'timeout');
    expect(row.querySelector('[part="error"]')!.textContent).toContain(
      '1 of 3 objects',
    );
    expect(row.querySelector('[part="failures"]')!.textContent).toContain(
      'db:',
    );
    expect(getValues(grid)).toEqual([10, 10, 10]);
    await setEditorValue(grid, getEditor(grid, 'timeout'), '11');
    expect(
      getRow(grid, 'timeout').querySelector('[part="failures"]'),
    ).toBeNull();
  });

  it('PROP-A12-F27 reports a partial write only once it happened', async () => {
    let allow = false;
    const grid = await createGrid({
      objects: services(),
      descriptors,
      multiObjectCommitPolicy: 'valid-only',
      beforeChange: () => (allow ? 'accept' : 'reject'),
    });
    let events = 0;
    grid.addEventListener('war-partial-apply', () => events++);
    await setEditorValue(grid, getEditor(grid, 'timeout'), '120');
    expect(getValues(grid)).toEqual([10, 20, 30]);
    expect(events).toBe(0);
    allow = true;
    await grid.transaction(() => {
      void grid.setValue('timeout', 120);
      expect(events).toBe(0);
    });
    expect(events).toBe(1);
    expect(getValues(grid)).toEqual([120, 20, 120]);
  });

  it('PROP-A12-F27 keeps quiet about a batch that is not written', async () => {
    const grid = await createGrid({
      objects: services(),
      descriptors,
      multiObjectCommitPolicy: 'valid-only',
      commitMode: 'manual',
    });
    let events = 0;
    grid.addEventListener('war-partial-apply', () => events++);
    await setEditorValue(grid, getEditor(grid, 'timeout'), '120');
    expect(events).toBe(0);
    grid.discard();
    expect(events).toBe(0);
    await setEditorValue(grid, getEditor(grid, 'timeout'), '120');
    await grid.apply();
    expect(events).toBe(1);
  });

  it('PROP-A12-F27 writes to the valid ones and reports the rest', async () => {
    const grid = await createGrid({
      objects: services(),
      descriptors,
      multiObjectCommitPolicy: 'valid-only',
    });
    const events: unknown[] = [];
    grid.addEventListener('war-partial-apply', (e) =>
      events.push((e as CustomEvent).detail),
    );
    await setEditorValue(grid, getEditor(grid, 'timeout'), '120');
    await tick();
    expect(getValues(grid)).toEqual([120, 20, 120]);
    expect(events).toMatchObject([
      { applied: [0, 2], skipped: [{ index: 1, name: 'db' }] },
    ]);
    expect(await grid.setValue('timeout', 500)).toBe(false);
  });

  it('PROP-A16-F12 leaves a vetoed object out of the step', async () => {
    const objects = services();
    const grid = await createGrid({
      objects,
      descriptors,
      multiObjectCommitPolicy: 'valid-only',
    });
    const before = getValues(grid);
    await grid.setValue('timeout', 120, { record: true });
    (grid.objects as { timeout: number }[])[1]!.timeout = 33;
    expect(await grid.undo()).toBe(true);
    expect(getValues(grid)).toEqual([before[0], 33, before[2]]);
  });

  it('PROP-A12-F27 aggregates and lists the errors by object', async () => {
    const same = services().map((one) => ({ ...one, timeout: 100 }));
    const grid = await createGrid({ objects: same, descriptors });
    expect(getRow(grid, 'timeout').textContent).toContain('1 of 3 objects');
    expect(grid.getErrorsByObject()).toMatchObject([
      { index: 0, errors: {} },
      { index: 1, errors: { timeout: expect.any(String) as string } },
      { index: 2, errors: {} },
    ]);
    grid.multiObjectAggregation = 'all-fail';
    await grid.updateComplete;
    expect(getRow(grid, 'timeout').querySelector('[part="error"]')).toBeNull();
  });

  it('PROP-A12-F26 enforces the rules of a schema and keeps them', async () => {
    const grid = await createGrid({
      schemaMessageOverrides: { maximum: 'At most {max}, please' },
      value: { port: 80 },
    });
    await grid.setSchema({
      properties: { port: { type: 'integer', maximum: 100 } },
      required: ['port'],
    });
    await grid.updateComplete;
    const row = () => getRow(grid, 'port');
    expect(row().querySelector('[aria-required="true"]')).not.toBeNull();
    await setEditorValue(grid, getEditor(grid, 'port'), '200');
    expect(row().textContent).toContain('At most 100, please');
    expect(await grid.setSchema('not a schema')).toBe(false);
    await grid.updateComplete;
    expect(getRoot(grid).querySelector('[data-row]')).not.toBeNull();
    expect(await grid.setValue('port', 300)).toBe(false);
  });
});
