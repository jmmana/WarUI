import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getEditor, getRow } from './property-grid-test-utils.js';
import type { WarPropertyHistoryOptions } from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function open(history: WarPropertyHistoryOptions = {}, extra = {}) {
  const value = { note: 'one', size: 1 };
  const grid = await createGrid({
    value,
    history,
    updateStrategy: 'mutate',
    ...extra,
  });
  await grid.updateComplete;
  await grid.setValue('size', 2, { record: true });
  await grid.updateComplete;
  const input = getEditor(grid, 'note');
  input?.focus();
  return { grid, value, input };
}

const type = (input: HTMLInputElement, text: string) => {
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
};

/** True when the grid took the key from the editor. */
function press(target: Element, key: string, ctrlKey = true): boolean {
  const event = new KeyboardEvent('keydown', {
    key,
    ctrlKey,
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

const tick = () => new Promise((done) => setTimeout(done, 5));

describe('war-property-grid undo inside an editor', () => {
  it('PROP-A16-F24 leaves typing to the editor, then leaves it', async () => {
    const { grid, value, input } = await open();
    type(input, 'two');
    expect(press(input, 'z')).toBe(false);
    expect([input.value, value.size]).toEqual(['two', 2]);
    // As the native undo would leave it.
    type(input, 'one');
    expect(press(input, 'y')).toBe(false);
    expect(press(input, 'z')).toBe(true);
    await tick();
    const root = grid.shadowRoot!;
    expect(root.activeElement).toBe(getRow(grid, 'note'));
    expect(value.size).toBe(2);
    expect(press(getRow(grid, 'note'), 'z')).toBe(true);
    await tick();
    expect(value).toEqual({ note: 'one', size: 1 });
  });

  it('PROP-A16-F24 drops the typing and undoes with grid-only', async () => {
    const { value, input } = await open({ inEditorUndo: 'grid-only' });
    type(input, 'two');
    expect(press(input, 'z')).toBe(true);
    await tick();
    expect([input.value, value.note, value.size]).toEqual(['one', 'one', 1]);
  });

  it('PROP-A16-F24 leaves the key alone with native-only', async () => {
    const { value, input } = await open({ inEditorUndo: 'native-only' });
    expect(press(input, 'z')).toBe(false);
    expect(value.size).toBe(2);
  });

  it.each(['change', 'input'] as const)(
    'PROP-A16-F24 cancels with Escape and keeps the steps, in %s mode',
    async (commitMode) => {
      const { grid, value, input } = await open(
        {},
        { commitMode, commitDebounceMs: 0 },
      );
      type(input, 'two');
      await tick();
      press(input, 'Escape', false);
      await tick();
      expect(value.note).toBe('one');
      expect(grid.getHistory().map((one) => one.label)).toEqual(['Size']);
    },
  );

  it('PROP-A16-F24 cancels only the edit in progress, in input mode', async () => {
    const extra = { commitMode: 'input', commitDebounceMs: 0 };
    const { grid, value, input } = await open({}, extra);
    type(input, 'two');
    await tick();
    press(input, 'Enter', false);
    input.focus();
    type(input, 'three');
    await tick();
    press(input, 'Escape', false);
    await tick();
    expect(value.note).toBe('two');
    expect(grid.getHistory().map((one) => one.label)).toEqual(['Note', 'Size']);
  });

  it('PROP-A16-F24 asks an editor of the app whether it has typing', async () => {
    let hasTyping = true;
    const editor = () => {
      const element = document.createElement('div');
      element.tabIndex = 0;
      element.className = 'own';
      Object.assign(element, { hasLocalUndo: () => hasTyping });
      return element;
    };
    const { value, grid } = await open(
      {},
      { descriptors: { note: { editor }, size: {} } },
    );
    const own = getRow(grid, 'note').querySelector('.own')!;
    expect(own).not.toBeNull();
    expect(press(own, 'z')).toBe(false);
    hasTyping = false;
    expect(press(own, 'z')).toBe(true);
    expect(value.size).toBe(2);
  });
});
