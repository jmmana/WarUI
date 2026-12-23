import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createGrid,
  getEditor,
  getRow,
  setEditorValue,
} from './property-grid-test-utils.js';
import { validateDescriptors } from './validate-descriptors.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const listen = (grid: EventTarget, name: string) => {
  const seen: unknown[] = [];
  grid.addEventListener(name, (e) => seen.push((e as CustomEvent).detail));
  return seen;
};

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

interface Job {
  start: number;
  first: string;
}

describe('war-property-grid derived metadata', () => {
  it('PROP-A02-F27 works out limits and defaults from the object', async () => {
    let runs = 0;
    const grid = await createGrid({
      showModifiedIndicator: true,
      descriptors: {
        start: { type: 'number' },
        end: {
          type: 'number',
          dependsOn: ['start'],
          constraints: (job: Job) => {
            runs += 1;
            return { min: job.start };
          },
        },
        first: {},
        shown: {
          dependsOn: ['first'],
          defaultValue: (job: Job) => `${job.first}!`,
        },
      },
      value: { start: 1, end: 5, first: 'Ana', shown: 'Ana!' },
    });
    const events = listen(grid, 'war-metadata-recomputed');
    const error = () => getRow(grid, 'end').querySelector('[part="error"]');
    expect(error()).toBeNull();
    const before = runs;
    await setEditorValue(grid, getEditor(grid, 'first'), 'Bo');
    await tick();
    expect(runs).toBe(before);
    expect(events).toEqual([{ keys: ['shown'] }]);
    expect(getRow(grid, 'shown').getAttribute('part')).toContain('changed');
    await setEditorValue(grid, getEditor(grid, 'start'), '9');
    await tick();
    expect(events.at(-1)).toEqual({ keys: ['end'] });
    expect(getEditor(grid, 'end').getAttribute('min')).toBe('9');
    expect(error()!.textContent).toContain('9');
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain('End: '),
    );
    await grid.resetProperty('shown');
    expect((grid.value as { shown: string }).shown).toBe('Bo!');
  });

  it('PROP-A02-F27 keeps the last value of a failing function', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const grid = await createGrid({
      descriptors: {
        size: { type: 'number' },
        max: {
          type: 'number',
          constraints: (object: { size: number }) => {
            if (object.size > 5) throw new Error('no');
            return { max: object.size };
          },
        },
      },
      value: { size: 3, max: 2 },
    });
    const found = listen(grid, 'war-descriptor-diagnostics');
    await setEditorValue(grid, getEditor(grid, 'size'), '7');
    await tick();
    expect(getEditor(grid, 'max').getAttribute('max')).toBe('3');
    expect(found).toMatchObject([
      { diagnostics: [{ code: 'WPG-D013', path: 'max' }] },
    ]);
    expect(
      validateDescriptors({ a: { dependsOn: ['b'] }, b: { dependsOn: ['a'] } }),
    ).toMatchObject([{ code: 'WPG-D012' }]);
  });
});
