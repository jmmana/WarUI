import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

async function mount(props: Record<string, unknown>): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    fieldMap: { title: 'name' },
    data: Array.from({ length: 6 }, (_, id) => ({ id, name: `Item ${id}` })),
    ...props,
  });
  document.body.append(element);
  await vi.waitFor(() => expect(rows(element)).toHaveLength(6), { timeout: 5000 });
  await element.updateComplete;
  return element;
}

const rows = (element: WarDataView) => [
  ...element.shadowRoot!.querySelectorAll<HTMLElement>('[data-war-row]'),
];
const press = (row: HTMLElement, key: string, init: KeyboardEventInit = {}) =>
  row.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, ...init }));

afterEach(() => document.body.replaceChildren());

describe('selection faults a user notices', () => {
  it('counts the rows of the dataset, not the keys held, after "select all of them"', async () => {
    const element = await mount({
      selectionMode: 'checkbox',
      selectionOptions: { selectAllScope: 'dataset', totalCount: 12480 },
    });
    element.selectEntireDataset();
    element.deselectKeys([1, 2]);
    await element.updateComplete;
    const line = element.shadowRoot!.querySelector('[part="selection-summary"]')!;
    expect(line.textContent.trim()).toBe(`${(12478).toLocaleString()} selected`);
  });

  it('extends with Shift+ArrowDown while the accessibility keys are on', async () => {
    const element = await mount({ selectionMode: 'multiple', a11y: {} });
    rows(element)[1]!.focus();
    press(rows(element)[1]!, ' ');
    press(rows(element)[1]!, 'ArrowDown', { shiftKey: true });
    expect(element.selectedKeys).toEqual([1, 2]);
  });

  it('keeps the focus in the list when the result becomes empty', async () => {
    const element = await mount({ a11y: {} });
    rows(element)[2]!.focus();
    element.data = [];
    await vi.waitFor(() =>
      expect(element.shadowRoot!.activeElement?.getAttribute('part')).toBe('empty'),
    );
  });
});

describe('DATA-A07-F10 skip-focus with wrapNavigation', () => {
  const skipping = (off: (key: number) => boolean) => ({
    selectionMode: 'multiple',
    selectionOptions: {
      disabledBehavior: 'skip-focus',
      wrapNavigation: true,
      isItemDisabled: (_: unknown, key: number) => off(key),
    },
  });
  const focusedKey = (element: WarDataView) =>
    element.shadowRoot!.activeElement?.getAttribute('data-key');

  it('wraps over the disabled items at both ends', async () => {
    const element = await mount(skipping((key) => key === 0 || key === 5));
    rows(element)[4]!.focus();
    press(rows(element)[4]!, 'ArrowDown');
    expect(focusedKey(element)).toBe('1');
    press(rows(element)[1]!, 'ArrowUp');
    expect(focusedKey(element)).toBe('4');
  });

  it('stays where it is, after one round, when every item is disabled', async () => {
    let calls = 0;
    const element = await mount(skipping(() => true));
    rows(element)[2]!.focus();
    element.selectionOptions!.isItemDisabled = () => {
      if (++calls > 100) throw new Error('the search does not end');
      return true;
    };
    press(rows(element)[2]!, 'ArrowDown');
    expect(focusedKey(element)).toBe('2');
    expect(calls).toBeLessThanOrEqual(6);
  });
});

describe('DATA-A07 development hints on a controlled selection', () => {
  it('DATA-A07-F08 F10 warns on the switch, on unknown keys and on locked keys', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const element = document.createElement('war-data-view') as WarDataView;
    Object.assign(element, {
      keyField: 'id',
      data: [{ id: 1 }, { id: 2 }],
      selectionMode: 'multiple',
      selectionOptions: {},
    });
    document.body.append(element);
    await element.updateComplete;
    const options = { controlled: true, isItemSelectable: (_: unknown, key: unknown) => key !== 2 };
    Object.assign(element, { selectionOptions: options, selectedKeys: [2, 9] });
    await element.updateComplete;
    const printed = warn.mock.calls.join('\n');
    expect(printed).toContain('uncontrolled to controlled');
    expect(printed).toContain('not in the data are kept: 9');
    expect(printed).toContain('cannot be selected: 2');
    expect(element.selectedKeys).toEqual([2, 9]);
    setDevMode(false);
    element.remove();
  });
});

describe('DATA-A07 selection work after each render', () => {
  const list = (options: Record<string, unknown>) =>
    mount({ selectionMode: 'checkbox', selectionOptions: options });

  it('DATA-A07-F07 keeps the whole-dataset selection when an equal filter arrives again', async () => {
    const element = await list({ totalCount: 500 });
    element.filter = () => true;
    await element.updateComplete;
    element.selectEntireDataset();
    await element.updateComplete;
    element.filter = () => true;
    await element.updateComplete;
    await element.updateComplete;
    expect(element.getSelectionModel()).toMatchObject({ mode: 'exclude', count: 500 });
    element.filter = (item) => (item as { id: number }).id < 3;
    await element.updateComplete;
    await element.updateComplete;
    expect(element.getSelectionModel()).toMatchObject({ mode: 'include', count: 0 });
  });

  it('DATA-A07-F08 walks no selected key when development mode is off', async () => {
    const seen = vi.fn((_: unknown, key: unknown) => key !== 9);
    const element = await list({ controlled: true, isItemSelectable: seen });
    element.filter = (item) => (item as { id: number }).id !== 2;
    await element.updateComplete;
    await vi.waitFor(() => expect(rows(element)).toHaveLength(5));
    seen.mockClear(); // drawn rows ask too; row 2 is no longer drawn
    element.selectedKeys = [2];
    await element.updateComplete;
    await element.updateComplete;
    expect(seen.mock.calls.filter(([, key]) => key === 2)).toHaveLength(0);
  });
});
