import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getRoot, getRow } from './property-grid-test-utils.js';
import type { WarPropertyHistoryOptions } from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const tick = () => new Promise((done) => setTimeout(done, 5));

async function open(history: WarPropertyHistoryOptions = {}) {
  const value = { width: 1, open: false };
  const grid = await createGrid({
    value,
    history: { showPanel: true, ...history },
    updateStrategy: 'mutate',
    toolbar: true,
  });
  await grid.updateComplete;
  await grid.setValue('width', 2, { record: true });
  await grid.updateComplete;
  const find = (selector: string) => getRoot(grid).querySelector(selector)!;
  return { grid, value, find };
}

/** True when the key was taken. */
function press(target: Element, key = 'z'): boolean {
  const event = new KeyboardEvent('keydown', {
    key,
    ctrlKey: true,
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

describe('war-property-grid history keys inside the element', () => {
  it('PROP-A16-F02 takes them on a toolbar button', async () => {
    const { value, find } = await open();
    const button = find('[aria-label="Undo"]');
    expect(press(button)).toBe(true);
    await tick();
    expect(value.width).toBe(1);
    expect(press(button, 'y')).toBe(true);
    await tick();
    expect(value.width).toBe(2);
  });

  it('PROP-A16-F02 takes them in the history panel', async () => {
    const { value, find } = await open();
    expect(press(find('[part="history-entry"]'))).toBe(true);
    await tick();
    expect(value.width).toBe(1);
  });

  it('PROP-A16-F02 lets the key go on with nothing to undo', async () => {
    const { grid, find } = await open();
    await grid.clearHistory();
    expect(press(find('[aria-label="Undo"]'))).toBe(false);
  });

  it('PROP-A16-F02 leaves a text field its own undo', async () => {
    const { value, find } = await open();
    expect(press(find('[part="search"]'))).toBe(false);
    expect(value.width).toBe(2);
  });

  it('PROP-A16-F02 takes one step for one key on a row', async () => {
    const { grid, value } = await open();
    await grid.setValue('width', 3, { record: true });
    expect(press(getRow(grid, 'width'))).toBe(true);
    await tick();
    expect(value.width).toBe(2);
  });

  it('PROP-A16-F02 leaves what the app handled, and follows the keymap', async () => {
    const { grid, value } = await open();
    const own = document.createElement('button');
    own.slot = 'toolbar';
    own.addEventListener('keydown', (event) => event.preventDefault());
    grid.append(own);
    press(own);
    await tick();
    expect(value.width).toBe(2);
    grid.history = { keyboard: false };
    const other = document.createElement('button');
    grid.append(other);
    expect(press(other)).toBe(false);
  });

  it('PROP-A16-F02 ignores keys from outside the element', async () => {
    const { value } = await open();
    expect(press(document.body)).toBe(false);
    expect(value.width).toBe(2);
  });
});
