import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createGrid,
  emitKey,
  getEditor,
  getLabels,
  getRoot,
  getRow,
  setEditorValue,
} from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type {
  ChangeRecord,
  WarPropertyArrayChange,
} from './property-grid-types.js';

setDevMode(false);

afterEach(() => {
  document.body.innerHTML = '';
});

const wait = (ms = 80) => new Promise((resolve) => setTimeout(resolve, ms));
const click = async (grid: WarPropertyGrid, selector: string) => {
  getRoot(grid).querySelector<HTMLButtonElement>(selector)!.click();
  await grid.updateComplete;
};
const type = (input: HTMLInputElement, value: string) => {
  input.focus();
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
};

describe('PROP-A01-F07 arrays', () => {
  const open = async (props: Partial<WarPropertyGrid> = {}) => {
    const changes: WarPropertyArrayChange[] = [];
    const grid = await createGrid({
      value: { origins: ['a', 'b', 'c'] },
      onArrayChange: (change) => changes.push(change),
      ...props,
    });
    await grid.expandAll();
    await grid.updateComplete;
    return { grid, changes };
  };

  it('reports insert, move, remove and set, with labels and news', async () => {
    const { grid, changes } = await open({
      arrays: { itemFactory: () => 'new' },
    });
    await click(grid, '[aria-label="Add item to Origins"]');
    await click(grid, '[aria-label="Move Origins item 1 down"]');
    await wait();
    expect(document.body.textContent).toContain('Moved to position 2 of 4');
    await click(grid, '[aria-label="Remove Origins item 3"]');
    await setEditorValue(grid, getEditor(grid, 'origins', '0'), 'z');
    expect(changes.map((c) => c.type)).toEqual([
      'insert',
      'move',
      'remove',
      'set',
    ]);
    expect(changes[1]).toMatchObject({ path: ['origins'], index: 0, to: 1 });
    expect(grid.getProperty('origins')).toEqual(['z', 'a', 'new']);
    await emitKey(grid, getRow(grid, 'origins', '0'), 'ArrowDown', {
      altKey: true,
    });
    expect(grid.getProperty('origins')).toEqual(['a', 'z', 'new']);
  });

  it('obeys the allow flags and shows holes and typed arrays', async () => {
    const { grid } = await open({
      arrays: { allowAdd: false, allowRemove: false, allowReorder: false },
    });
    expect(getRoot(grid).querySelectorAll('button.action')).toHaveLength(0);
    grid.value = { list: [1, , 3], bytes: new Uint8Array(2) };
    await grid.expandAll();
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['List', '[0]', '[1]', '[2]', 'Bytes']);
    expect(getRow(grid, 'bytes').querySelector('input')).toBeNull();
  });
});

describe('PROP-A01-F10 commit timing', () => {
  it('input mode commits after the debounce and Escape takes it back', async () => {
    const changes = vi.fn();
    const grid = await createGrid({
      value: { t: 'a' },
      commitMode: 'input',
      commitDebounceMs: 20,
      onPropertyChange: changes,
    });
    const input = getEditor(grid, 't');
    type(input, 'ab');
    type(input, 'abc');
    expect(changes).not.toHaveBeenCalled();
    await wait(50);
    expect(changes).toHaveBeenCalledOnce();
    await emitKey(grid, input, 'Escape');
    expect(grid.value).toEqual({ t: 'a' });
  });

  it('manual mode waits, marks, applies one batch or discards', async () => {
    const onValueChange = vi.fn();
    const onPendingChange = vi.fn();
    const events =
      vi.fn<(event: CustomEvent<{ records: ChangeRecord[] }>) => void>();
    const grid = await createGrid({
      value: { a: 1, b: 2 },
      commitMode: 'manual',
      onPendingChange,
    });
    grid.addEventListener(
      'war-value-change',
      events as unknown as EventListener,
    );
    grid.onValueChange = undefined;
    await setEditorValue(grid, getEditor(grid, 'a'), '10');
    await setEditorValue(grid, getEditor(grid, 'b'), '20');
    expect(events).not.toHaveBeenCalled();
    expect(grid.hasPendingChanges).toBe(true);
    const cell = getRow(grid, 'a').querySelector('[role="gridcell"]')!;
    expect(cell.getAttribute('aria-description')).toContain(
      'modified, not applied',
    );
    await click(grid, '[part="apply"]');
    expect(events).toHaveBeenCalledOnce();
    expect(events.mock.calls[0]![0].detail.records).toHaveLength(2);
    expect(grid.value).toEqual({ a: 10, b: 20 });
    expect(onPendingChange.mock.calls).toEqual([[true], [false]]);
    await setEditorValue(grid, getEditor(grid, 'a'), '99');
    await click(grid, '[part="discard"]');
    expect(getEditor(grid, 'a').value).toBe('10');
    await setEditorValue(grid, getEditor(grid, 'a'), '5');
    grid.remove();
    expect(onPendingChange).toHaveBeenLastCalledWith(true);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe('PROP-A01-F11 converters', () => {
  const cents = {
    format: (value: unknown) => ((value as number) / 100).toFixed(2),
    parse: (text: string) => Math.round(Number(text) * 100),
  };

  it('shows and parses text, keeps the model on failure', async () => {
    const onParseError = vi.fn();
    const onPropertyChange = vi.fn<(record: ChangeRecord) => void>();
    const grid = await createGrid({
      value: { priceCents: 1999 },
      descriptors: { priceCents: { converter: cents } },
      onParseError,
      onPropertyChange,
    });
    const input = () => getEditor(grid, 'priceCents');
    expect(input().value).toBe('19.99');
    await setEditorValue(grid, input(), '20.50');
    expect(onPropertyChange.mock.calls[0]![0].next).toBe(2050);
    await setEditorValue(grid, input(), 'abc');
    expect(onParseError).toHaveBeenCalledOnce();
    expect(onPropertyChange).toHaveBeenCalledOnce();
    expect(grid.getProperty('priceCents')).toBe(2050);
    expect(input().getAttribute('aria-invalid')).toBe('true');
    const id = input().getAttribute('aria-errormessage')!;
    expect(getRoot(grid).getElementById(id)).not.toBeNull();
  });
});

describe('PROP-A01-F12 beforeChange', () => {
  const create = (props: Partial<WarPropertyGrid>) =>
    createGrid({
      value: { id: 'x', port: 80 },
      beforeChange: (change) =>
        change.path[0] === 'id'
          ? { reject: 'The id is locked' }
          : { value: Math.min(65535, change.next as number) },
      ...props,
    });

  it('commits the transformed value and rejects with a reason', async () => {
    const onChangeRejected = vi.fn();
    const changes = vi.fn();
    const grid = await create({ onChangeRejected, onPropertyChange: changes });
    await setEditorValue(grid, getEditor(grid, 'port'), '70000');
    expect(grid.getProperty('port')).toBe(65535);
    await setEditorValue(grid, getEditor(grid, 'id'), 'y');
    expect(onChangeRejected).toHaveBeenCalledOnce();
    expect(changes).toHaveBeenCalledOnce();
    expect(getEditor(grid, 'id').value).toBe('x');
    await wait();
    expect(document.body.textContent).toContain('The id is locked');
  });

  it('is busy while it waits and a newer edit cancels the older one', async () => {
    const answers: ((value: 'accept') => void)[] = [];
    const grid = await create({
      beforeChange: () => new Promise((resolve) => answers.push(resolve)),
    });
    const first = grid.setProperty('port', 1);
    await grid.updateComplete;
    const cell = getRow(grid, 'port').querySelector('[role="gridcell"]')!;
    expect(cell.getAttribute('aria-busy')).toBe('true');
    const second = grid.setProperty('port', 2);
    answers[1]!('accept');
    answers[0]!('accept');
    expect([await first, await second]).toEqual([false, true]);
    expect(grid.getProperty('port')).toBe(2);
    const late = grid.setProperty('port', 3);
    await wait(0);
    grid.remove();
    answers[2]!('accept');
    expect(await late).toBe(false);
  });

  it('treats a throwing hook as a rejection', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const grid = await create({
      beforeChange: () => {
        throw new Error('boom');
      },
    });
    expect(await grid.setProperty('port', 1)).toBe(false);
    expect(warn.mock.calls.join()).toContain('boom');
    warn.mockRestore();
  });
});
