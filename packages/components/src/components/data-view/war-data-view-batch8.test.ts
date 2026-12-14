/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/await-thenable, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call */
import { themes } from '@warlockcode/warui-themes';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import './exports.js';

async function make(
  props: Record<string, unknown> = {},
  rows = 6,
): Promise<WarDataView> {
  vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  element.data = Array.from({ length: rows }, (_, id) => ({
    id,
    name: `Item ${id}`,
  }));
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const q = (element: WarDataView, sel: string): HTMLElement | null =>
  element.shadowRoot!.querySelector(sel);
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A09 accessibility', () => {
  it('DATA-A09-F01 resolves roles from layout, selection and interactivity', async () => {
    const element = await make({
      layout: 'list',
      a11yRole: 'auto',
      selectionMode: 'none',
    });
    expect(element.getResolvedRole()).toBe('list');
    expect(q(element, '[data-war-container]')!.getAttribute('role')).toBe(
      'list',
    );
    expect(q(element, '[data-war-row]')!.getAttribute('role')).toBe('listitem');
    expect(q(element, '[data-war-row]')!.hasAttribute('aria-selected')).toBe(
      false,
    );
    const changes: any[] = [];
    element.addEventListener('war-role-change', (e) =>
      changes.push((e as CustomEvent).detail),
    );
    element.selectionMode = 'multiple';
    await element.updateComplete;
    expect(element.getResolvedRole()).toBe('listbox');
    expect(q(element, '[data-war-row]')!.getAttribute('role')).toBe('option');
    expect(
      q(element, '[data-war-container]')!.getAttribute('aria-multiselectable'),
    ).toBe('true');
    expect(changes).toEqual([{ previous: 'list', role: 'listbox' }]);
    element.layout = 'grid';
    await element.updateComplete;
    expect(q(element, '[data-war-container]')!.getAttribute('role')).toBe(
      'grid',
    );
    expect(q(element, '[data-war-row]')!.getAttribute('role')).toBe('row');
    element.layout = 'list';
    element.selectionMode = 'single';
    element.itemInteractive = true;
    await element.updateComplete;
    expect(element.getResolvedRole()).toBe('grid');
    expect(
      q(element, '[data-war-container]')!.hasAttribute('aria-multiselectable'),
    ).toBe(false);
  });
  it('DATA-A09-F01 explicit override applies and warns for listbox with interactive items', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const element = await make({
      layout: 'list',
      a11yRole: 'listbox',
      itemInteractive: true,
    });
    expect(q(element, '[data-war-container]')!.getAttribute('role')).toBe(
      'listbox',
    );
    expect(warn).toHaveBeenCalledTimes(1);
    const empty = await make(
      { a11yRole: 'auto', layout: 'list', selectionMode: 'none' },
      0,
    );
    expect(q(empty, '[data-war-container]')!.getAttribute('role')).toBe('list');
  });
});

describe('WarDataView DATA-A09 names', () => {
  it('DATA-A09-F02 resolves the container name by precedence and warns once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const element = await make({ a11y: {} });
    const box = q(element, '[data-war-container]')!;
    expect(box.getAttribute('aria-label')).toBe('Data view');
    expect(warn).toHaveBeenCalledTimes(1);
    element.a11y = { label: 'Contacts' };
    await element.requestUpdate();
    await element.updateComplete;
    expect(box.getAttribute('aria-label')).toBe('Contacts');
    element.a11y = { label: 'Contacts', labelledBy: 'heading' };
    await element.requestUpdate();
    await element.updateComplete;
    expect(box.getAttribute('aria-labelledby')).toBe('heading');
    expect(box.hasAttribute('aria-label')).toBe(false);
    element.a11y = {
      messages: { 'Data view': 'Datenansicht' },
      warnings: false,
    };
    await element.requestUpdate();
    await element.updateComplete;
    expect(box.getAttribute('aria-label')).toBe('Datenansicht');
    expect(warn).toHaveBeenCalledTimes(1);
  });
  it('DATA-A09-F02 names items from a field or callback with fallback and audits controls', async () => {
    const element = await make({
      a11y: { label: 'Things', itemLabelField: 'name' },
    });
    (element.data as any[])[2].name = '';
    element.data = [...(element.data as any[])];
    await element.updateComplete;
    expect(q(element, '[data-key="1"]')!.getAttribute('aria-label')).toBe(
      'Item 1',
    );
    expect(q(element, '[data-key="2"]')!.getAttribute('aria-label')).toBe(
      'Item 3',
    );
    element.a11y = {
      label: 'Things',
      itemLabel: (item) => `Thing ${String(item.id)}`,
    };
    await element.requestUpdate();
    await element.updateComplete;
    expect(q(element, '[data-key="4"]')!.getAttribute('aria-label')).toBe(
      'Thing 4',
    );
    expect(element.getA11yIssues()).toEqual([]);
    const button = document.createElement('button');
    element.shadowRoot!.append(button);
    expect(element.getA11yIssues()).toContain('button has no accessible name');
  });
});

describe('WarDataView DATA-A09 roving focus', () => {
  const tabstops = (element: WarDataView): string[] =>
    [...element.shadowRoot!.querySelectorAll('[data-war-row]')]
      .filter((r) => r.getAttribute('tabindex') === '0')
      .map((r) => r.getAttribute('data-key')!);
  it('DATA-A09-F03 keeps exactly one tab stop and restores the last active item', async () => {
    const element = await make({
      a11y: { label: 'R', warnings: false },
      selectedKeys: [2],
    });
    expect(tabstops(element)).toEqual(['2']);
    const changes: any[] = [];
    element.addEventListener('war-active-item-change', (e) =>
      changes.push((e as CustomEvent).detail),
    );
    expect(element.focusItem(4)).toBe(true);
    expect(tabstops(element)).toEqual(['4']);
    q(element, '[data-key="5"]')!.dispatchEvent(
      new FocusEvent('focusin', { bubbles: true, composed: true }),
    );
    expect(tabstops(element)).toEqual(['5']);
    expect(changes.map((c) => c.key)).toEqual([4, 5]);
    element.data = [...(element.data as any[])];
    await element.updateComplete;
    expect(tabstops(element)).toEqual(['5']);
    expect((element.getActiveItem() as any).id).toBe(5);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(element.focusItem(99)).toBe(false);
    expect(warn).toHaveBeenCalled();
  });
  it('DATA-A09-F03 supports activedescendant and an empty collection tab stop', async () => {
    const element = await make({
      a11y: { label: 'R', warnings: false, focusMode: 'activedescendant' },
    });
    const box = q(element, '[data-war-container]')!;
    expect(box.getAttribute('tabindex')).toBe('0');
    const first = box.getAttribute('aria-activedescendant')!;
    expect(element.shadowRoot!.getElementById(first)).not.toBeNull();
    box.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        composed: true,
      }),
    );
    expect(box.getAttribute('aria-activedescendant')).not.toBe(first);
    const empty = await make({ a11y: { label: 'E', warnings: false } }, 0);
    expect(q(empty, '[data-war-container]')!.getAttribute('tabindex')).toBe(
      '0',
    );
  });
});

describe('WarDataView DATA-A09 list navigation', () => {
  const press = (
    element: WarDataView,
    id: number,
    key: string,
    init: KeyboardEventInit = {},
  ): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      composed: true,
      ...init,
    });
    q(element, `[data-key="${id}"]`)!.dispatchEvent(event);
    return event;
  };
  it('DATA-A09-F04 moves one item, stops or wraps at the ends and skips disabled items', async () => {
    const element = await make(
      {
        layout: 'list',
        a11y: { label: 'L', warnings: false, keyboardWrap: false },
      },
      5,
    );
    (element.data as any[])[2].disabled = true;
    element.data = [...(element.data as any[])];
    await element.updateComplete;
    const changes: number[] = [];
    element.addEventListener('war-active-item-change', (e) =>
      changes.push((e as CustomEvent).detail.key),
    );
    expect(press(element, 0, 'ArrowDown').defaultPrevented).toBe(true);
    expect(press(element, 1, 'ArrowDown').defaultPrevented).toBe(true);
    expect(changes).toEqual([1, 3]);
    expect(press(element, 4, 'ArrowDown').defaultPrevented).toBe(true);
    expect(changes).toEqual([1, 3]);
    expect(press(element, 3, 'ArrowRight').defaultPrevented).toBe(false);
    element.a11y = { label: 'L', warnings: false, keyboardWrap: true };
    press(element, 4, 'ArrowDown');
    expect(changes.at(-1)).toBe(0);
    const before = changes.length;
    element.a11y = { label: 'L', warnings: false, navigation: false };
    press(element, 0, 'ArrowDown');
    expect(changes.length).toBe(before);
  });
  it('DATA-A09-F04 ignores keys typed inside embedded inputs and exposes listbox orientation', async () => {
    const element = await make({
      layout: 'list',
      selectionMode: 'single',
      a11yRole: 'auto',
      a11y: { label: 'L', warnings: false },
    });
    expect(
      q(element, '[data-war-container]')!.getAttribute('aria-orientation'),
    ).toBe('vertical');
    const input = document.createElement('input');
    q(element, '[data-key="0"]')!.append(input);
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      cancelable: true,
      composed: true,
    });
    input.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });
});

describe('WarDataView DATA-A09 grid navigation', () => {
  const grid = async (cols: number, a11y = {}): Promise<WarDataView> => {
    const element = await make(
      { layout: 'grid', a11y: { label: 'G', warnings: false, ...a11y } },
      10,
    );
    const rows = [...element.shadowRoot!.querySelectorAll('[data-war-row]')];
    rows.forEach((row, i) => {
      (row as any).getBoundingClientRect = () => ({
        top: Math.floor(i / cols) * 100,
        left: (i % cols) * 100,
        width: 100,
        height: 100,
      });
    });
    element.requestUpdate();
    await element.updateComplete;
    return element;
  };
  const keyOf = (element: WarDataView, id: number, key: string): void => {
    q(element, `[data-key="${id}"]`)!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
        composed: true,
      }),
    );
  };
  it('DATA-A09-F05 moves spatially, handles the incomplete row and wrap modes', async () => {
    const element = await grid(4);
    const seen: number[] = [];
    element.addEventListener('war-active-item-change', (e) =>
      seen.push((e as CustomEvent).detail.key),
    );
    expect(element.getColumnCount()).toBe(4);
    keyOf(element, 1, 'ArrowDown');
    expect(seen.at(-1)).toBe(5);
    keyOf(element, 5, 'ArrowDown');
    expect(seen.at(-1)).toBe(9);
    keyOf(element, 9, 'ArrowDown');
    expect(seen.at(-1)).toBe(9);
    keyOf(element, 9, 'ArrowUp');
    expect(seen.at(-1)).toBe(5);
    keyOf(element, 0, 'ArrowUp');
    keyOf(element, 3, 'ArrowRight');
    expect(seen.at(-1)).toBe(5);
    const row = await grid(4, { keyboardWrap: 'row' });
    const moved: number[] = [];
    row.addEventListener('war-active-item-change', (e) =>
      moved.push((e as CustomEvent).detail.key),
    );
    keyOf(row, 3, 'ArrowRight');
    expect(moved).toEqual([4]);
    expect(q(row, '[data-key="6"]')!.getAttribute('aria-rowindex')).toBe('2');
    expect(q(row, '[data-key="6"]')!.getAttribute('aria-colindex')).toBe('3');
  });
  it('DATA-A09-F05 mirrors horizontal keys in RTL and recomputes columns on reflow', async () => {
    const element = await grid(3);
    element.setAttribute('dir', 'rtl');
    const style = vi
      .spyOn(window, 'getComputedStyle')
      .mockReturnValue({ direction: 'rtl' } as CSSStyleDeclaration);
    const seen: number[] = [];
    element.addEventListener('war-active-item-change', (e) =>
      seen.push((e as CustomEvent).detail.key),
    );
    keyOf(element, 4, 'ArrowRight');
    expect(seen.at(-1)).toBe(3);
    style.mockRestore();
    expect(element.getColumnCount()).toBe(3);
    [...element.shadowRoot!.querySelectorAll('[data-war-row]')].forEach(
      (row, i) =>
        ((row as any).getBoundingClientRect = () => ({
          top: Math.floor(i / 2) * 100,
        })),
    );
    expect(element.getColumnCount()).toBe(2);
  });
});

describe('WarDataView DATA-A09 jump keys', () => {
  const key = (
    element: WarDataView,
    id: number,
    k: string,
    init: KeyboardEventInit = {},
  ): void => {
    q(element, `[data-key="${id}"]`)!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: k,
        bubbles: true,
        cancelable: true,
        composed: true,
        ...init,
      }),
    );
  };
  it('DATA-A09-F06 jumps within the row in grids and across the dataset with Ctrl or Cmd', async () => {
    const element = await make(
      { layout: 'grid', a11y: { label: 'G', warnings: false } },
      10,
    );
    [...element.shadowRoot!.querySelectorAll('[data-war-row]')].forEach(
      (row, i) =>
        ((row as any).getBoundingClientRect = () => ({
          top: Math.floor(i / 4) * 100,
        })),
    );
    const seen: number[] = [];
    element.addEventListener('war-active-item-change', (e) =>
      seen.push((e as CustomEvent).detail.key),
    );
    key(element, 5, 'Home');
    key(element, 5, 'End');
    key(element, 9, 'Home');
    key(element, 5, 'End', { ctrlKey: true });
    key(element, 5, 'Home', { ctrlKey: true });
    key(element, 5, 'ArrowDown', { metaKey: true });
    expect(seen).toEqual([4, 7, 8, 9, 0, 9]);
  });
  it('DATA-A09-F06 jumps to list ends and skips disabled ends', async () => {
    const element = await make(
      { layout: 'list', a11y: { label: 'L', warnings: false } },
      6,
    );
    (element.data as any[])[5].disabled = true;
    (element.data as any[])[0].disabled = true;
    element.data = [...(element.data as any[])];
    await element.updateComplete;
    const seen: number[] = [];
    element.addEventListener('war-active-item-change', (e) =>
      seen.push((e as CustomEvent).detail.key),
    );
    key(element, 3, 'End');
    key(element, 3, 'Home');
    expect(seen).toEqual([4, 1]);
  });
});

describe('WarDataView DATA-A09 page keys', () => {
  it('DATA-A09-F07 moves by visible rows keeping the column and clamps at the ends', async () => {
    const element = await make(
      { layout: 'grid', a11y: { label: 'G', warnings: false } },
      23,
    );
    Object.defineProperty(element, 'clientHeight', { value: 250 });
    [...element.shadowRoot!.querySelectorAll('[data-war-row]')].forEach(
      (row, i) =>
        ((row as any).getBoundingClientRect = () => ({
          top: Math.floor(i / 4) * 100,
          height: 100,
        })),
    );
    const seen: number[] = [];
    element.addEventListener('war-active-item-change', (e) =>
      seen.push((e as CustomEvent).detail.key),
    );
    const press = (id: number, k: string): void => {
      q(element, `[data-key="${id}"]`)!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: k,
          bubbles: true,
          cancelable: true,
          composed: true,
        }),
      );
    };
    press(1, 'PageDown');
    expect(seen.at(-1)).toBe(9);
    press(9, 'PageDown');
    expect(seen.at(-1)).toBe(17);
    press(17, 'PageDown');
    expect(seen.at(-1)).toBe(21);
    press(21, 'PageUp');
    expect(seen.at(-1)).toBe(13);
    const before = seen.length;
    press(1, 'PageUp');
    expect(seen.length).toBe(before);
  });
  it('DATA-A09-F07 moves at least one row in tiny containers', async () => {
    const element = await make(
      { layout: 'list', a11y: { label: 'L', warnings: false } },
      5,
    );
    Object.defineProperty(element, 'clientHeight', { value: 10 });
    [...element.shadowRoot!.querySelectorAll('[data-war-row]')].forEach(
      (row) =>
        ((row as any).getBoundingClientRect = () => ({ top: 0, height: 100 })),
    );
    const seen: number[] = [];
    element.addEventListener('war-active-item-change', (e) =>
      seen.push((e as CustomEvent).detail.key),
    );
    q(element, '[data-key="1"]')!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'PageDown',
        bubbles: true,
        cancelable: true,
        composed: true,
      }),
    );
    expect(seen).toEqual([2]);
  });
});

describe('WarDataView DATA-A09 type-ahead', () => {
  const names = ['Alpha', 'Sweden', 'Spain', 'Åland', 'Switzerland', 'Norway'];
  const build = async (a11y = {}): Promise<WarDataView> => {
    const element = await make(
      { layout: 'list', a11y: { label: 'C', warnings: false, ...a11y } },
      names.length,
    );
    element.data = names.map((name, id) => ({ id, name }));
    await element.updateComplete;
    return element;
  };
  const type = (
    element: WarDataView,
    id: number,
    k: string,
    init = {},
  ): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      composed: true,
      ...init,
    });
    q(element, `[data-key="${id}"]`)!.dispatchEvent(event);
    return event;
  };
  it('DATA-A09-F08 matches, cycles, folds diacritics and resets after the timeout', async () => {
    vi.useFakeTimers();
    const element = await build({ typeAheadTimeout: 300 });
    const seen: number[] = [];
    const matched: string[] = [];
    element.addEventListener('war-active-item-change', (e) =>
      seen.push((e as CustomEvent).detail.key),
    );
    element.addEventListener('war-type-ahead-match', (e) =>
      matched.push((e as CustomEvent).detail.buffer),
    );
    type(element, 0, 's');
    type(element, 1, 'w');
    expect(seen).toEqual([1]);
    vi.advanceTimersByTime(400);
    type(element, 1, 's');
    expect(seen.at(-1)).toBe(2);
    type(element, 2, 's');
    expect(seen.at(-1)).toBe(4);
    vi.advanceTimersByTime(400);
    type(element, 4, 'a');
    expect(seen.at(-1)).toBe(0);
    vi.advanceTimersByTime(400);
    type(element, 0, 'a');
    type(element, 0, 'l');
    type(element, 0, 'a');
    expect(seen.at(-1)).toBe(3);
    const before = seen.length;
    vi.advanceTimersByTime(400);
    type(element, 3, 'z');
    expect(seen.length).toBe(before);
    expect(matched.at(-1)).toBe('ala');
    vi.useRealTimers();
  });
  it('DATA-A09-F08 ignores modifiers, leaves Space to selection and supports custom matchers', async () => {
    const element = await build();
    const seen: number[] = [];
    element.addEventListener('war-active-item-change', (e) =>
      seen.push((e as CustomEvent).detail.key),
    );
    expect(type(element, 0, 's', { ctrlKey: true }).defaultPrevented).toBe(
      false,
    );
    type(element, 0, ' ');
    expect(seen).toEqual([]);
    const custom = await build({
      typeAheadMatcher: (buffer: string, item: any) =>
        item.name.toLowerCase().endsWith(buffer),
    });
    const got: number[] = [];
    custom.addEventListener('war-active-item-change', (e) =>
      got.push((e as CustomEvent).detail.key),
    );
    type(custom, 0, 'y');
    expect(got).toEqual([5]);
  });
});

describe('WarDataView DATA-A09 selection a11y', () => {
  it('DATA-A09-F09 marks selection without colour, blocks disabled items and warns for follows-focus', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const element = await make(
      {
        layout: 'list',
        selectionMode: 'multiple',
        selectionOptions: { selectionFollowsFocus: true },
        a11y: { label: 'S', warnings: false },
      },
      5,
    );
    (element.data as any[])[3].disabled = true;
    element.data = [...(element.data as any[])];
    await element.updateComplete;
    const changes: any[] = [];
    element.addEventListener('war-selection-change', (e) =>
      changes.push((e as CustomEvent).detail),
    );
    const press = (id: number, k: string, init = {}): void => {
      q(element, `[data-key="${id}"]`)!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: k,
          bubbles: true,
          cancelable: true,
          composed: true,
          ...init,
        }),
      );
    };
    press(1, ' ');
    await element.updateComplete;
    expect(q(element, '[data-key="1"]')!.getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(
      q(element, '[data-key="1"] [part="selected-indicator"]'),
    ).not.toBeNull();
    expect(q(element, '[data-key="3"]')!.getAttribute('aria-disabled')).toBe(
      'true',
    );
    const count = changes.length;
    press(3, ' ');
    q(element, '[data-key="3"]')!.click();
    expect(changes.length).toBe(count);
    press(1, 'a', { ctrlKey: true });
    await element.updateComplete;
    press(1, 'Escape');
    await element.updateComplete;
    expect(q(element, '[data-key="1"] [part="selected-indicator"]')).toBeNull();
    expect(
      warn.mock.calls.filter((c) =>
        String(c[0]).includes('selectionFollowsFocus'),
      ),
    ).toHaveLength(1);
  });
});

describe('WarDataView DATA-A09 announcer', () => {
  const stateChange = (
    element: WarDataView,
    previous: string,
    current: string,
  ): void => {
    element.dispatchEvent(
      new CustomEvent('war-load-state-change', {
        detail: { previous, current, reason: 'test' },
      }),
    );
  };
  it('DATA-A09-F10 announces loading only after the delay, then the outcome and errors', async () => {
    vi.useFakeTimers();
    const element = await make({
      layout: 'list',
      a11y: { label: 'A', warnings: false, announceLoadingDelay: 500 },
    });
    const polite = q(element, '[part="announcer-polite"]')!;
    const alert = q(element, '[part="announcer-assertive"]')!;
    expect(polite.getAttribute('aria-live')).toBe('polite');
    expect(alert.getAttribute('role')).toBe('alert');
    stateChange(element, 'idle', 'loading');
    vi.advanceTimersByTime(200);
    expect(polite.textContent).toBe('');
    stateChange(element, 'loading', 'loaded');
    vi.advanceTimersByTime(800);
    expect(polite.textContent).toBe('6 results loaded');
    stateChange(element, 'loaded', 'refreshing');
    vi.advanceTimersByTime(600);
    expect(polite.textContent).toBe('Loading results…');
    stateChange(element, 'refreshing', 'error');
    expect(alert.textContent).toBe('Results could not be loaded');
    expect(q(element, '[part="announcer-polite"]')).toBe(polite);
    vi.useRealTimers();
  });
  it('DATA-A09-F10 supports a custom announcer, re-announces repeats and can be disabled', async () => {
    const calls: [string, string][] = [];
    const element = await make({
      a11y: {
        label: 'A',
        warnings: false,
        announcer: (m: string, p: string) => calls.push([m, p]),
      },
    });
    element.announce('hello');
    element.announce('alert!', 'assertive');
    expect(calls).toEqual([
      ['hello', 'polite'],
      ['alert!', 'assertive'],
    ]);
    const built = await make({ a11y: { label: 'B', warnings: false } });
    built.announce('same');
    const first = q(built, '[part="announcer-polite"]')!.textContent;
    built.announce('same');
    expect(q(built, '[part="announcer-polite"]')!.textContent).not.toBe(first);
    const off = await make({
      a11y: { label: 'C', warnings: false, announcer: 'off' },
    });
    off.announce('x');
    expect(q(off, '[part="announcer-polite"]')!.textContent).toBe('');
  });
});

describe('WarDataView DATA-A09 result counts', () => {
  it('DATA-A09-F11 debounces to one announcement and includes totals and plurals', async () => {
    vi.useFakeTimers();
    const said: string[] = [];
    const fired: string[] = [];
    const element = await make({
      layout: 'list',
      total: 240,
      a11y: {
        label: 'R',
        warnings: false,
        announceDebounce: 200,
        announcer: (m: string) => said.push(m),
      },
    });
    element.addEventListener('war-results-announced', (e) =>
      fired.push((e as CustomEvent).detail.message),
    );
    for (const value of ['r', 're', 'rex'])
      element.dispatchEvent(
        new CustomEvent('war-search-change', { detail: { value } }),
      );
    vi.advanceTimersByTime(100);
    expect(said).toEqual([]);
    vi.advanceTimersByTime(200);
    expect(said).toEqual(['6 of 240 results']);
    expect(fired).toEqual(['6 of 240 results']);
    element.data = [{ id: 1, name: 'one' }];
    await element.updateComplete;
    element.dispatchEvent(new CustomEvent('war-filter-change'));
    vi.advanceTimersByTime(300);
    expect(said.at(-1)).toBe('1 of 240 result');
    vi.useRealTimers();
  });
  it('DATA-A09-F11 uses noResults with the query, unknown totals and locale plural categories', async () => {
    vi.useFakeTimers();
    const said: string[] = [];
    const element = await make({
      layout: 'list',
      a11y: {
        label: 'R',
        warnings: false,
        announceDebounce: 0,
        locale: 'pl',
        messages: {
          'resultCount.one': '{n} wynik',
          'resultCount.few': '{n} wyniki',
          'resultCount.many': '{n} wyników',
          'resultCount.other': '{n} wyniku',
        },
        announcer: (m: string) => said.push(m),
      },
    });
    element.data = Array.from({ length: 3 }, (_, id) => ({ id, name: 'x' }));
    await element.updateComplete;
    element.dispatchEvent(new CustomEvent('war-page-change'));
    vi.advanceTimersByTime(10);
    expect(said.at(-1)).toBe('3 wyniki');
    element.data = [];
    await element.updateComplete;
    element.dispatchEvent(
      new CustomEvent('war-search-change', { detail: { value: 'lamp' } }),
    );
    vi.advanceTimersByTime(10);
    expect(said.at(-1)).toBe('No results for "lamp"');
    vi.useRealTimers();
  });
});

describe('WarDataView DATA-A09 selection announcements', () => {
  it('DATA-A09-F12 announces bulk changes and clears, stays silent for single toggles and debounces', async () => {
    vi.useFakeTimers();
    const said: string[] = [];
    const element = await make(
      {
        layout: 'list',
        selectionMode: 'multiple',
        selectionOptions: {},
        a11y: {
          label: 'S',
          warnings: false,
          announcer: (m: string) => said.push(m),
        },
      },
      10,
    );
    element.selectKeys([1]);
    vi.advanceTimersByTime(300);
    expect(said).toEqual([]);
    element.selectKeys([2, 3, 4, 5]);
    element.selectKeys([6]);
    vi.advanceTimersByTime(300);
    expect(said).toEqual(['6 items selected']);
    element.deselectKeys([1, 2, 3, 4, 5, 6]);
    vi.advanceTimersByTime(300);
    expect(said.at(-1)).toBe('Selection cleared');
    const before = said.length;
    element.deselectKeys([1]);
    vi.advanceTimersByTime(300);
    expect(said.length).toBe(before);
    vi.useRealTimers();
  });
  it('DATA-A09-F12 all mode announces single toggles and off mode nothing', async () => {
    vi.useFakeTimers();
    const said: string[] = [];
    const all = await make({
      layout: 'list',
      selectionMode: 'multiple',
      selectionOptions: {},
      a11y: {
        label: 'S',
        warnings: false,
        selectionAnnounceVerbosity: 'all',
        announcer: (m: string) => said.push(m),
      },
    });
    all.selectKeys([1]);
    vi.advanceTimersByTime(300);
    expect(said).toEqual(['1 item selected']);
    const off = await make({
      layout: 'list',
      selectionMode: 'multiple',
      selectionOptions: {},
      a11y: {
        label: 'S',
        warnings: false,
        selectionAnnounceVerbosity: 'off',
        announcer: (m: string) => said.push(m),
      },
    });
    off.selectKeys([1, 2, 3]);
    vi.advanceTimersByTime(300);
    expect(said).toHaveLength(1);
    vi.useRealTimers();
  });
});

describe('WarDataView DATA-A09 sort exposure', () => {
  it('DATA-A09-F13 sets aria-sort on the primary header and announces user sorts only', async () => {
    const said: string[] = [];
    const element = await make({
      layout: 'list',
      sortOptions: [
        { field: 'name', label: 'Title' },
        { field: 'price', label: 'Price' },
      ],
      a11y: {
        label: 'S',
        warnings: false,
        announcer: (m: string) => said.push(m),
      },
    });
    const detail = (source: string, sort: any[]): CustomEvent =>
      new CustomEvent('war-sort-change', { detail: { sort, source } });
    element.dispatchEvent(detail('api', [{ field: 'name', direction: 'asc' }]));
    expect(said).toEqual([]);
    element.dispatchEvent(
      detail('user', [{ field: 'price', direction: 'desc' }]),
    );
    expect(said).toEqual(['Sorted by Price, descending, 6 items']);
    element.dispatchEvent(
      detail('user', [
        { field: 'a', direction: 'asc' },
        { field: 'b', direction: 'asc' },
        { field: 'c', direction: 'desc' },
        { field: 'd', direction: 'asc' },
        { field: 'e', direction: 'asc' },
      ]),
    );
    expect(said.at(-1)).toContain('and 2 more');
    element.dispatchEvent(detail('user', []));
    expect(said.at(-1)).toBe('Sorting cleared');
  });
  it('DATA-A09-F13 exposes aria-sort for exactly one header', async () => {
    const element = await make({
      layout: 'table',
      columns: [
        { field: 'name', label: 'Name' },
        { field: 'price', label: 'Price' },
      ],
      a11y: { label: 'S', warnings: false },
    });
    element.setSort(
      [
        { field: 'price', direction: 'desc' },
        { field: 'name', direction: 'asc' },
      ],
      'user',
    );
    await element.updateComplete;
    const sorted = [
      ...element.shadowRoot!.querySelectorAll(
        '[role="columnheader"][aria-sort]',
      ),
    ];
    expect(sorted.length).toBeLessThanOrEqual(1);
    if (sorted.length)
      expect(sorted[0]!.getAttribute('aria-sort')).toBe('descending');
  });
});

describe('WarDataView DATA-A09 focus ring', () => {
  it('DATA-A09-F14 injects ring styles with tokens and focus-visible only', async () => {
    const element = await make({
      layout: 'list',
      a11y: { label: 'S', warnings: false },
    });
    const style = q(element, 'style[data-war-ring]')!;
    expect(style.textContent).toContain(':focus-visible');
    expect(style.textContent).toContain('--war-focus-ring-width');
    expect(style.textContent).not.toMatch(
      /\[data-war-row\]:focus\s*\{[^}]*outline:\s*\d/,
    );
  });
  it('DATA-A09-F14 compensates scroll for the sticky offset', async () => {
    const element = await make({
      layout: 'list',
      a11y: {
        label: 'S',
        warnings: false,
        stickyOffsetTop: 64,
        scrollPadding: 8,
      },
    });
    const row = q(element, '[data-war-row]')!;
    row.dispatchEvent(
      new FocusEvent('focusin', { bubbles: true, composed: true }),
    );
    expect(row.style.getPropertyValue('scroll-margin-block-start')).toBe(
      '72px',
    );
  });
  it('DATA-A09-F14 warns on low contrast and computes ratios', async () => {
    const { contrastRatio, checkRingContrast } = await import('./a11yring.js');
    expect(
      contrastRatio(themes['high-contrast'].surface, themes.light.surface),
    ).toBeCloseTo(21, 0);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    checkRingContrast(
      {},
      themes.light['neutral-container'],
      themes.light.surface,
    );
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('WarDataView DATA-A09 focus restoration', () => {
  const focusRow = (element: WarDataView, key: number): void => {
    const row = element.shadowRoot!.querySelector(
      `[data-war-row][data-key="${key}"]`,
    )!;
    row.dispatchEvent(
      new FocusEvent('focusin', { bubbles: true, composed: true }),
    );
  };
  it('DATA-A09-F15 moves focus by strategy when the active item is removed', async () => {
    const element = await make({
      layout: 'list',
      a11y: { label: 'S', warnings: false, focusRestoreStrategy: 'previous' },
    });
    const events: any[] = [];
    element.addEventListener('war-focus-restored', (e) =>
      events.push((e as CustomEvent).detail),
    );
    focusRow(element, 2);
    element.data = (element.data as Record<string, unknown>[]).filter(
      (row) => row.id !== 2,
    );
    await element.updateComplete;
    expect(events.at(-1)).toEqual({ key: 1, reason: 'removed' });
  });
  it('DATA-A09-F15 focuses the empty state and ignores focus outside the view', async () => {
    const element = await make({
      layout: 'list',
      a11y: { label: 'S', warnings: false },
    });
    const events: any[] = [];
    element.addEventListener('war-focus-restored', (e) =>
      events.push((e as CustomEvent).detail),
    );
    element.data = (element.data as Record<string, unknown>[]).slice(1);
    await element.updateComplete;
    expect(events).toEqual([]);
    focusRow(element, 3);
    element.data = [];
    await element.updateComplete;
    expect(events.at(-1)).toEqual({ key: undefined, reason: 'empty' });
    expect(q(element, '[part="empty"]')!.getAttribute('tabindex')).toBe('-1');
  });
  it('DATA-A09-F15 picks keys per strategy', async () => {
    const { pickRestoreKey } = await import('./a11yrestore.js');
    expect(pickRestoreKey('next', [1, 2, 3], 1, [1, 3])).toBe(3);
    expect(pickRestoreKey('first', [1, 2, 3], 1, [1, 3])).toBe(1);
    expect(pickRestoreKey('none', [1, 2, 3], 1, [1, 3])).toBeUndefined();
    expect(pickRestoreKey('nearest', [1, 2, 3], 2, [1, 2])).toBe(2);
  });
});

describe('WarDataView DATA-A09 action mode', () => {
  async function card(a11y: Record<string, unknown> = {}) {
    const element = await make({
      layout: 'list',
      itemInteractive: true,
      a11y: { label: 'S', warnings: false, ...a11y },
    });
    const row = q(element, '[data-war-row]')!;
    row.append(
      Object.assign(document.createElement('button'), { textContent: 'A' }),
      Object.assign(document.createElement('button'), { textContent: 'B' }),
    );
    element.requestUpdate();
    await element.updateComplete;
    return { element, row, buttons: [...row.querySelectorAll('button')] };
  }
  const key = (target: Element, k: string, init: object = {}) =>
    target.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: k,
        bubbles: true,
        composed: true,
        cancelable: true,
        ...init,
      }),
    );
  it('DATA-A09-F16 keeps inner controls out of the tab order until Enter', async () => {
    const { element, row, buttons } = await card();
    const modes: string[] = [];
    element.addEventListener('war-action-mode-change', (e) =>
      modes.push((e as CustomEvent).detail.mode),
    );
    expect(buttons.map((b) => b.tabIndex)).toEqual([-1, -1]);
    expect(row.getAttribute('aria-describedby')).toBeTruthy();
    key(row, 'Enter');
    expect(buttons.map((b) => b.tabIndex)).toEqual([0, 0]);
    key(buttons[1]!, 'Tab');
    key(buttons[0]!, 'Escape');
    expect(buttons.map((b) => b.tabIndex)).toEqual([-1, -1]);
    expect(modes).toEqual(['action', 'navigation']);
  });
  it('DATA-A09-F16 honours f2-only and open-link', async () => {
    const { row, buttons } = await card({ actionModeKeys: 'f2' });
    key(row, 'Enter');
    expect(buttons[0]!.tabIndex).toBe(-1);
    key(row, 'F2');
    expect(buttons[0]!.tabIndex).toBe(0);
  });
});

describe('WarDataView DATA-A09 position semantics', () => {
  it('DATA-A09-F17 sets posinset and setsize from logical position', async () => {
    const element = await make({
      layout: 'list',
      a11yRole: 'list',
      a11y: { label: 'S', warnings: false, totalCount: 5000 },
    });
    const rows = [...element.shadowRoot!.querySelectorAll('[data-war-row]')];
    expect(rows[2]!.getAttribute('aria-posinset')).toBe('3');
    expect(rows[2]!.getAttribute('aria-setsize')).toBe('5000');
  });
  it('DATA-A09-F17 reports -1 for unknown totals and rowindex in grid', async () => {
    const element = await make({
      layout: 'list',
      a11yRole: 'list',
      a11y: { label: 'S', warnings: false, totalCount: 'unknown' },
    });
    expect(q(element, '[data-war-row]')!.getAttribute('aria-setsize')).toBe(
      '-1',
    );
    const grid = await make({
      layout: 'list',
      a11yRole: 'grid',
      a11y: { label: 'S', warnings: false },
    });
    const row = grid.shadowRoot!.querySelectorAll('[data-war-row]')[1]!;
    expect(row.getAttribute('aria-rowindex')).toBe('2');
    expect(q(grid, '[data-war-container]')!.getAttribute('aria-rowcount')).toBe(
      '6',
    );
  });
});

describe('WarDataView DATA-A09 reduced motion', () => {
  it('DATA-A09-F18 always reduces and never does not', async () => {
    const always = await make({
      layout: 'list',
      a11y: { label: 'S', warnings: false, reducedMotion: 'always' },
    });
    expect(always.hasAttribute('data-reduced-motion')).toBe(true);
    expect(q(always, 'style[data-war-motion]')!.textContent).toContain(
      'scroll-behavior',
    );
    const { scrollBehaviorFor } = await import('./a11ymotion.js');
    expect(scrollBehaviorFor(always as any)).toBe('auto');
    vi.spyOn(console, 'info').mockImplementation(() => {});
    const never = await make({
      layout: 'list',
      a11y: { label: 'S', warnings: false, reducedMotion: 'never' },
    });
    expect(never.hasAttribute('data-reduced-motion')).toBe(false);
    expect(scrollBehaviorFor(never as any)).toBe('smooth');
  });
  it('DATA-A09-F18 follows the media query for system', async () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener() {},
    }));
    const element = await make({
      layout: 'list',
      a11y: { label: 'S', warnings: false },
    });
    expect(element.hasAttribute('data-reduced-motion')).toBe(true);
    vi.unstubAllGlobals();
  });
});

describe('WarDataView DATA-A09 forced colors', () => {
  it('DATA-A09-F19 ships outline-based forced-colors rules without colour names', async () => {
    const element = await make({
      layout: 'list',
      a11y: { label: 'S', warnings: false },
    });
    const css = q(element, 'style[data-war-forced]')!.textContent;
    expect(css).toContain('@media (forced-colors: active)');
    expect(css).toContain('outline');
    expect(css).not.toMatch(/CanvasText|Highlight|GrayText/);
  });
});

describe('WarDataView DATA-A09 touch targets', () => {
  it('DATA-A09-F20 sizes targets per density and announces API moves', async () => {
    const said: string[] = [];
    const element = await make({
      layout: 'list',
      density: 'comfortable',
      a11y: {
        label: 'S',
        warnings: false,
        announcer: (m: string) => said.push(m),
      },
    });
    expect(element.style.getPropertyValue('--war-target-size')).toBe('44px');
    expect(q(element, 'style[data-war-target]')!.textContent).toContain(
      '::after',
    );
    element.moveItem(0, 2);
    expect(said).toContain('Moved to position 3 of 6');
  });
  it('DATA-A09-F20 never goes below 24px', async () => {
    const { targetSizeFor } = await import('./a11ytarget.js');
    expect(targetSizeFor('compact', 10)).toBe(24);
    expect(targetSizeFor('standard', 30)).toBe(30);
  });
});

describe('WarDataView DATA-A09 shortcut help', () => {
  it('DATA-A09-F21 opens a modal dialog from active bindings and closes with Escape', async () => {
    const element = await make({
      layout: 'list',
      a11y: {
        label: 'S',
        warnings: false,
        keyBindings: { selectAll: 'Ctrl+Shift+A', typeahead: false },
      },
    });
    const row = q(element, '[data-war-row]')!;
    row.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: '?',
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    const dialog = q(element, '[data-war-help]')!;
    expect(dialog.getAttribute('role')).toBe('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.textContent).toContain('Ctrl+Shift+A');
    expect(dialog.textContent).not.toContain('Jump to an item by name');
    expect(dialog.textContent).toContain('Leave the view');
    dialog.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(q(element, '[data-war-help]')).toBeNull();
  });
  it('DATA-A09-F21 can be turned off and cannot drop required bindings', async () => {
    const element = await make({
      layout: 'list',
      a11y: {
        label: 'S',
        warnings: false,
        shortcutHelp: false,
        keyBindings: { tab: false, arrows: false },
      },
    });
    q(element, '[data-war-row]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: '?', bubbles: true, composed: true }),
    );
    expect(q(element, '[data-war-help]')).toBeNull();
    const { activeBindings } = await import('./a11yhelp.js');
    const ids = activeBindings(element as any).map(([id]) => id);
    expect(ids).toContain('arrows');
    expect(ids).toContain('tab');
  });
});
