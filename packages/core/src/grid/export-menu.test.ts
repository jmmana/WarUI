// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import { createExportMenu } from './export-menu.js';
import {
  createMarkdownExportAdapter,
  registerExportAdapter,
  unregisterExportAdapter,
} from './export-adapters.js';
import { createGridLocale } from './locale.js';

const make = (opts = {}) => {
  const grid = createGrid({
    rows: [{ id: 1, n: 'a' }, { id: 2, n: 'b' }],
    getRowId: (r: { id: number }) => String(r.id),
    batching: 'sync',
    columns: [{ id: 'id', field: 'id', header: 'Id' }, { id: 'n', field: 'n', header: 'Name' }],
  });
  const menu = createExportMenu(grid, opts);
  document.body.append(menu.element);
  const button = menu.element.querySelector('button')!;
  const el = menu.element.querySelector<HTMLElement>('[role=menu]')!;
  const items = () => [...el.querySelectorAll<HTMLElement>('[role^=menuitem]')];
  const key = (t: Element, k: string) =>
    t.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  return { grid, menu, button, el, items, key };
};

afterEach(() => {
  unregisterExportAdapter('markdown');
  document.body.replaceChildren();
});

describe('GRID-A20-F26 export menu', () => {
  it('AC1: Enter, Space or ArrowDown opens, arrows navigate, Escape closes and returns focus', () => {
    const { button, el, items, key } = make();
    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    for (const k of ['Enter', ' ', 'ArrowDown']) {
      key(button, k);
      expect(button.getAttribute('aria-expanded')).toBe('true');
      expect(document.activeElement).toBe(items()[0]);
      key(el, 'Escape');
      expect(button.getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(button);
    }
    key(button, 'ArrowUp');
    const list = items().filter((i) => i.getAttribute('aria-disabled') !== 'true');
    expect(document.activeElement).toBe(list[list.length - 1]);
    key(el, 'Home');
    expect(document.activeElement).toBe(list[0]);
    key(el, 'ArrowDown');
    expect(document.activeElement).toBe(list[1]);
    expect(list[1]!.tabIndex).toBe(0);
    expect(list[0]!.tabIndex).toBe(-1);
    key(el, 'End');
    expect(document.activeElement).toBe(list[list.length - 1]);
    key(el, 'Tab');
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('AC2: entries reflect registered adapters incl. custom ones, re-read on reopen', () => {
    const { menu, items, button, key, el } = make({ showScope: false, showImport: false, showPrint: false });
    key(button, 'Enter');
    const before = items().map((i) => i.textContent);
    expect(before.length).toBeGreaterThan(0);
    expect(before.join()).not.toContain('Markdown');
    menu.close();
    registerExportAdapter(createMarkdownExportAdapter());
    key(button, 'Enter');
    expect(items().map((i) => i.textContent).join()).toContain('Markdown');
    key(el, 'Escape');
  });

  it('formats option filters and orders entries; toggles hide entries', () => {
    registerExportAdapter(createMarkdownExportAdapter());
    const { menu, items, button, key } = make({ formats: ['markdown', 'csv', 'nope'], showImport: false, showPrint: false });
    key(button, 'Enter');
    const ex = items().filter((i) => i.dataset['kind'] === 'export');
    expect(ex.map((i) => i.dataset['id'])).toEqual(['markdown', 'csv']);
    menu.update({ showScope: false });
    expect(items().some((i) => i.dataset['kind'] === 'scope')).toBe(false);
    menu.update({ showPrint: true, showImport: true });
    expect(items().some((i) => i.dataset['kind'] === 'print')).toBe(true);
    expect(items().some((i) => i.dataset['kind'] === 'import')).toBe(true);
  });

  it('AC3: Selected scope is aria-disabled with explanation, enabled with a selection', () => {
    const { grid, button, el, key, menu } = make();
    key(button, 'Enter');
    const sel = el.querySelector<HTMLElement>('[data-id=selected]')!;
    expect(sel.getAttribute('role')).toBe('menuitemradio');
    expect(sel.getAttribute('aria-disabled')).toBe('true');
    expect(sel.title).toMatch(/Select at least one row/u);
    const hint = document.getElementById(sel.getAttribute('aria-describedby')!)!;
    expect(hint.textContent).toBe(sel.title);
    menu.close();
    grid.selectRows(['1']);
    key(button, 'Enter');
    expect(el.querySelector('[data-id=selected]')!.getAttribute('aria-disabled')).toBeNull();
  });

  it('scope radio group sets aria-checked and keeps the menu open', () => {
    const { button, el, key } = make();
    key(button, 'Enter');
    el.querySelector<HTMLElement>('[data-id=all]')!.click();
    expect(el.querySelector('[data-id=all]')!.getAttribute('aria-checked')).toBe('true');
    expect(el.querySelector('[data-id=visible]')!.getAttribute('aria-checked')).toBe('false');
    expect(button.getAttribute('aria-expanded')).toBe('true');
  });

  it('choosing an export entry runs the export with the chosen scope', async () => {
    const events: unknown[] = [];
    const { button, el, key } = make({ output: 'string', onEvent: (e: unknown) => events.push(e) });
    key(button, 'Enter');
    el.querySelector<HTMLElement>('[data-id=all]')!.click();
    el.querySelector<HTMLElement>('[data-kind=export][data-id=csv]')!.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(events[0]).toMatchObject({ type: 'export', format: 'csv', scope: 'all', rowCount: 2 });
  });

  it('AC4: labels come from the grid i18n bundle and messages overrides', () => {
    const locale = createGridLocale({ locale: 'es', onWarning: () => undefined });
    locale.registerLocale('es', { 'exportMenu.button': 'Exportar', 'exportMenu.print': 'Imprimir' });
    const { button, el, key, menu, items } = make({ locale });
    expect(button.textContent).toBe('Exportar');
    key(button, 'Enter');
    expect(items().some((i) => i.textContent === 'Imprimir')).toBe(true);
    menu.update({ messages: { 'exportMenu.print': 'Drucken' } });
    expect(el.textContent).toContain('Drucken');
  });

  it('renderItem can change entries', () => {
    const { button, items, key } = make({
      renderItem: (item: { kind: string }, element: HTMLElement) => {
        if (item.kind === 'print') element.dataset['custom'] = 'yes';
      },
    });
    key(button, 'Enter');
    expect(items().find((i) => i.dataset['kind'] === 'print')!.dataset['custom']).toBe('yes');
  });

  it('edge: RTL mirrors the menu anchor and narrow screens cap its width', () => {
    const { menu, el, button, key } = make();
    menu.element.dir = 'rtl';
    key(button, 'Enter');
    expect(el.dataset['dir']).toBe('rtl');
    expect(el.style.insetInlineEnd).toBe('0');
    expect(el.style.maxInlineSize).toBe('calc(100vw - 16px)');
  });

  it('destroy removes the element', () => {
    const { menu } = make();
    menu.destroy();
    expect(document.querySelector('[role=menu]')).toBeNull();
  });
});
