import { afterEach, describe, expect, it } from 'vitest';
import { create, getCells, getEvents } from './__fixtures__/proof.js';

afterEach(() => {
  document.body.innerHTML = '';
});

type Picker = Awaited<ReturnType<typeof create>>;

const getFocused = (el: Picker) => getCells(el).findIndex((cell) => cell.tabIndex === 0);

async function press(el: Picker, key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  getCells(el)[getFocused(el)]!.dispatchEvent(event);
  await el.updateComplete;
  return event;
}

/** March 2024 is focused: the third month, the first quarter. */
describe('DATE-A05-F01 month grid columns', () => {
  it.each([
    [undefined, 4],
    [3, 3],
  ])('monthColumns %s draws rows of %i', async (monthColumns, columns) => {
    const el = await create({ startView: 'month', monthColumns });
    const rows = [...el.shadowRoot!.querySelectorAll('.cells [role=row]')];
    expect(rows.map((row) => row.children.length)).toEqual(Array(12 / columns).fill(columns));
  });

  it('keeps the whole month in the name of a one-letter cell', async () => {
    const el = await create({ startView: 'month', monthFormat: 'narrow' });
    expect(getCells(el)[2]!.textContent.trim()).toBe('M');
    expect(getCells(el)[2]!.getAttribute('aria-label')).toContain('March');
  });
});

describe('DATE-A05-F22 keys in the period views', () => {
  it.each([
    ['month', undefined, 2, 6],
    ['month', 3, 2, 5],
    ['quarter', undefined, 0, 0],
  ])('%s view, %s columns: down goes one row', async (startView, monthColumns, from, to) => {
    const mode = startView === 'quarter' ? 'quarter' : 'date';
    const el = await create({ mode, startView, monthColumns });
    expect(getFocused(el)).toBe(from);
    await press(el, 'ArrowDown');
    // One row of quarters is the whole year: the same quarter of the next one.
    expect(getFocused(el)).toBe(to);
    await press(el, 'ArrowUp');
    expect(getFocused(el)).toBe(from);
  });

  it.each([
    [undefined, 0, 3],
    [3, 0, 2],
  ])('Home and End stay in the row (%s columns)', async (monthColumns, first, last) => {
    const el = await create({ startView: 'month', monthColumns });
    expect((await press(el, 'End')).defaultPrevented).toBe(true);
    expect(getFocused(el)).toBe(last);
    await press(el, 'Home');
    expect(getFocused(el)).toBe(first);
  });

  it('steps up with Ctrl+ArrowUp without a keyboard pattern', async () => {
    const el = await create({ startView: 'month' });
    const views = getEvents(el, 'view-change');
    await press(el, 'ArrowUp', { ctrlKey: true });
    expect(views[0]?.['view']).toBe('year');
  });

  it('leaves Ctrl+ArrowUp to a key binding that has it', async () => {
    const keyBindings = { nextDay: ['Ctrl+ArrowUp'] };
    const el = await create({ startView: 'month', keyBindings });
    const views = getEvents(el, 'view-change');
    await press(el, 'ArrowUp', { ctrlKey: true });
    expect(views).toEqual([]);
    expect(getFocused(el)).toBe(3);
  });
});
