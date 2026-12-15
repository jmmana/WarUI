// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './full.js';
import {
  formatShortcut,
  commandScore,
  matchesShortcut,
} from './element-workspace.js';
import { openPopupMenu } from './popup-menu.js';

type Row = { id: number; name: string; status: string; qty: number };
defineWarGrid();
afterEach(() => {
  document.body.replaceChildren();
  sessionStorage.clear();
  vi.useRealTimers();
});

const mount = (props: Partial<WarGridElement<Row>> = {}) => {
  const element = document.createElement('war-grid') as WarGridElement<Row>;
  element.columns = [
    { id: 'name', field: 'name', header: 'Name' },
    { id: 'status', field: 'status', header: 'Status' },
    { id: 'qty', field: 'qty', header: 'Qty' },
  ];
  element.rowData = [
    { id: 1, name: 'Ada, "the first"', status: 'Open', qty: 2 },
    { id: 2, name: 'Bo', status: 'Won', qty: 4 },
  ];
  element.selectionMode = 'multiple';
  element.gridOptions = { getRowId: (row) => row.id };
  Object.assign(element, props);
  document.body.append(element);
  return element;
};
const key = (target: Element, name: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
const hiddenIds = (element: WarGridElement<Row>) =>
  element
    .api!.getColumns()
    .filter((column) => column.hidden)
    .map((column) => column.id);

describe('menus (GRID-A22-F06, F23)', () => {
  const items = [
    { id: 'a', label: 'Alpha', run: vi.fn() },
    { id: 'line', label: '', separator: true },
    { id: 'b', label: 'Beta', disabled: true, run: vi.fn() },
    { id: 'c', label: 'Bravo', shortcut: 'Ctrl+B', run: vi.fn() },
  ];
  const anchor = () =>
    document.body.appendChild(document.createElement('button'));
  const focused = () => (document.activeElement as HTMLElement).dataset['item'];

  it('keeps one item in the tab order and skips separators', () => {
    const menu = openPopupMenu(anchor(), items);
    const buttons = [...menu.element.querySelectorAll('button')];
    expect(buttons.map((button) => button.tabIndex)).toEqual([0, -1, -1]);
    expect(menu.element.querySelector('[role=separator]')).not.toBeNull();
    key(menu.element, 'ArrowDown');
    expect(focused()).toBe('b');
    expect(buttons.map((button) => button.tabIndex)).toEqual([-1, 0, -1]);
    // A disabled item takes focus but does nothing.
    (document.activeElement as HTMLElement).click();
    expect(items[2]!.run).not.toHaveBeenCalled();
    expect(menu.element.textContent).toContain('Ctrl+B');
  });

  it('wraps only when loop is on', () => {
    const menu = openPopupMenu(anchor(), items, { loop: false });
    key(menu.element, 'ArrowUp');
    expect(focused()).toBe('a');
    key(menu.element, 'End');
    key(menu.element, 'ArrowDown');
    expect(focused()).toBe('c');
    menu.close();
    const looping = openPopupMenu(anchor(), items);
    key(looping.element, 'ArrowUp');
    expect(focused()).toBe('c');
  });

  it('moves to the item that starts with the typed letters', () => {
    const menu = openPopupMenu(anchor(), items);
    key(menu.element, 'b');
    expect(focused()).toBe('b');
    key(menu.element, 'r');
    expect(focused()).toBe('c');
    const off = openPopupMenu(anchor(), items, { typeahead: false });
    key(off.element, 'b');
    expect(focused()).toBe('a');
  });

  it('shows a submenu of a sheet as its own view', () => {
    const run = vi.fn();
    const menu = openPopupMenu(
      anchor(),
      [
        {
          id: 'move',
          label: 'Move',
          items: [{ id: 'north', label: 'North', run }],
        },
      ],
      { presentation: 'sheet' },
    );
    menu.element.querySelector<HTMLElement>('[data-item=move]')!.click();
    expect(focused()).toBe('back');
    key(menu.element, 'Escape');
    expect(focused()).toBe('move');
    menu.element.querySelector<HTMLElement>('[data-item=move]')!.click();
    menu.element.querySelector<HTMLElement>('[data-item=north]')!.click();
    expect(run).toHaveBeenCalled();
  });

  it('opens the cell menu after a long press and reports the source', () => {
    vi.useFakeTimers();
    const opened = vi.fn();
    const element = mount({
      contextMenu: (_cell, defaults) => defaults,
      menuOptions: { touch: { longPressMs: 300, presentation: 'sheet' } },
    });
    element.addEventListener('war-menu-open', (event) => {
      opened((event as CustomEvent<{ source: string }>).detail.source);
    });
    const cell = element.querySelector('[role=gridcell]')!;
    const press = (type: string, x = 10) =>
      cell.dispatchEvent(
        Object.assign(new Event(type, { bubbles: true }), {
          pointerType: 'touch',
          clientX: x,
          clientY: 10,
        }),
      );
    press('pointerdown');
    press('pointermove', 40);
    vi.advanceTimersByTime(400);
    expect(opened).not.toHaveBeenCalled();
    press('pointerdown');
    vi.advanceTimersByTime(400);
    expect(opened).toHaveBeenCalledWith('touch');
    expect(
      document.querySelector<HTMLElement>('[role=menu]')!.dataset[
        'presentation'
      ],
    ).toBe('sheet');
  });
});

describe('built-in commands need no lazy code', () => {
  it('runs export.csv and reports the chrome state on the first call', () => {
    const original = URL.createObjectURL.bind(URL);
    URL.createObjectURL = () => 'blob:x';
    try {
      const element = mount({ toolbar: { export: {} } });
      expect(element.getChromeState().version).toBe(1);
      expect(element.executeCommand('export.csv')).toBe(true);
    } finally {
      URL.createObjectURL = original;
    }
  });
});

describe('export (GRID-A22-F09)', () => {
  it('writes RFC 4180 text for the rows and columns in scope', async () => {
    const written: string[] = [];
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: { writeText: (text: string) => void written.push(text) },
    });
    const before = vi.fn();
    const element = mount({ toolbar: { export: { onBeforeExport: before } } });
    const original = URL.createObjectURL.bind(URL);
    const blobs: Blob[] = [];
    URL.createObjectURL = (blob: Blob) => (blobs.push(blob), 'blob:x');
    try {
      expect(await element.exportData('csv')).toBe(true);
      expect(await blobs[0]!.text()).toBe(
        'Name,Status,Qty\r\n"Ada, ""the first""",Open,2\r\nBo,Won,4',
      );
      element.api!.setSelection(['2']);
      await element.exportData('clipboard', {
        scope: 'selected',
        columns: ['name'],
        includeHeaders: false,
      });
      expect(written).toEqual(['Bo']);
      before.mockReturnValue(false);
      expect(await element.exportData('json')).toBe(false);
    } finally {
      URL.createObjectURL = original;
      vi.unstubAllGlobals();
    }
  });

  it('quotes text a spreadsheet would run as a formula, and leaves numbers alone', async () => {
    const element = mount({
      rowData: [
        {
          id: 1,
          name: '=HYPERLINK("http://x","y")',
          status: '@SUM(1)',
          qty: -2,
        },
        { id: 2, name: 'Bo', status: '-Won', qty: 4 },
      ],
    });
    const original = URL.createObjectURL.bind(URL);
    const blobs: Blob[] = [];
    URL.createObjectURL = (blob: Blob) => (blobs.push(blob), 'blob:x');
    try {
      await element.exportData('csv', { includeHeaders: false });
      expect(await blobs[0]!.text()).toBe(
        '"\'=HYPERLINK(""http://x"",""y"")",\'@SUM(1),-2\r\nBo,\'-Won,4',
      );
      await element.exportData('tsv', {
        includeHeaders: false,
        formulaGuard: false,
        columns: ['status', 'qty'],
      });
      expect(await blobs[1]!.text()).toBe('@SUM(1)\t-2\r\n-Won\t4');
      await element.exportData('json', { columns: ['status'] });
      expect(JSON.parse(await blobs[2]!.text())).toEqual([
        { status: '@SUM(1)' },
        { status: '-Won' },
      ]);
    } finally {
      URL.createObjectURL = original;
    }
  });

  it('offers the selected scope only with a selection', () => {
    const element = mount({
      toolbar: { export: { formats: ['csv', 'json'] } },
    });
    const button = [...element.querySelectorAll('.wg-toolbar button')].at(
      -1,
    ) as HTMLElement;
    button.click();
    const menu = document.querySelector('[role=menu]')!;
    expect(
      [...menu.querySelectorAll('[role=menuitem]')].map(
        (item) => item.textContent,
      ),
    ).toEqual(['CSV', 'JSON']);
    expect(
      menu
        .querySelector('[data-item=scope-selected]')!
        .getAttribute('aria-disabled'),
    ).toBe('true');
  });
});

describe('sidebar (GRID-A22-F13 to F17)', () => {
  it('opens one panel at a time and clamps its width', () => {
    const changed = vi.fn();
    const element = mount({
      sideBar: { width: 900, minWidth: 200, maxWidth: 400 },
    });
    element.addEventListener('war-tool-panel-change', (event) => {
      changed((event as CustomEvent<{ panel: string | null }>).detail.panel);
    });
    const tabs = [...element.querySelectorAll<HTMLElement>('[role=tab]')];
    expect(tabs.map((tab) => tab.textContent)).toEqual(['Columns', 'Filters']);
    expect(element.getOpenedToolPanel()).toBeNull();
    tabs[0]!.click();
    expect(element.getOpenedToolPanel()).toBe('columns');
    expect(
      element.querySelector<HTMLElement>('.wg-side-panel')!.style.inlineSize,
    ).toBe('400px');
    expect(element.openToolPanel('filters')).toBe(true);
    expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
    ]);
    expect(
      element.querySelector('.wg-side-panel')!.contains(document.activeElement),
    ).toBe(true);
    tabs[1]!.click();
    expect(changed.mock.calls.map((call) => call[0] as unknown)).toEqual([
      'columns',
      'filters',
      null,
    ]);
    key(element.querySelector('.wg-side-resize')!, 'ArrowLeft');
    expect(element.getChromeState().sideBar!.width).toBe(400);
  });

  it('opens through the API with the tab strip hidden', () => {
    const element = mount({ sideBar: { hiddenByDefault: true } });
    expect(element.querySelector<HTMLElement>('.wg-side')!.hidden).toBe(true);
    element.openToolPanel('columns');
    expect(element.querySelector<HTMLElement>('.wg-side')!.hidden).toBe(false);
  });

  it('hides, shows and moves columns from the columns panel', () => {
    const element = mount({ sideBar: { defaultPanel: 'columns' } });
    const panel = () => element.querySelector('.wg-side-panel')!;
    panel()
      .querySelector<HTMLInputElement>('[data-key="show:status"]')!
      .click();
    expect(hiddenIds(element)).toEqual(['status']);
    const search =
      panel().querySelector<HTMLInputElement>('input[type=search]')!;
    search.value = 'q';
    search.dispatchEvent(new Event('input'));
    expect(panel().querySelectorAll('li')).toHaveLength(1);
    search.value = '';
    search.dispatchEvent(new Event('input'));
    panel().querySelector<HTMLElement>('[data-key="down:name"]')!.click();
    expect(element.api!.getColumns().map((column) => column.id)).toEqual([
      'status',
      'name',
      'qty',
    ]);
    expect(hiddenIds(element)).toEqual(['status']);
  });

  it('groups rows from the columns panel when grouping is on', async () => {
    const element = mount({
      sideBar: { defaultPanel: 'columns' },
      grouping: { groupBy: [] },
    });
    element
      .querySelector<HTMLElement>('.wg-side-panel [data-key="group:status"]')!
      .click();
    expect(element.groupingApi!.getGroupBy()).toEqual(['status']);
    await new Promise((resolve) => setTimeout(resolve, 5));
    element
      .querySelector<HTMLElement>('.wg-side-panel [data-key="chip:status"]')!
      .click();
    expect(element.groupingApi!.getGroupBy()).toEqual([]);
  });

  it('edits the filter model from the filters panel', () => {
    const changes = vi.fn();
    const element = mount({
      sideBar: { defaultPanel: 'filters' },
      filterModel: { status: 'won' },
    });
    element.addEventListener('war-filter-change', changes);
    const panel = element.querySelector('.wg-side-panel')!;
    const active = panel.querySelector('details.is-active')!;
    expect(active.textContent).toContain('Status');
    expect((active as HTMLDetailsElement).open).toBe(true);
    const box = panel.querySelector<HTMLInputElement>('details input')!;
    box.value = 'bo';
    box.dispatchEvent(new Event('input'));
    expect(element.filterModel).toEqual({ name: 'bo', status: 'won' });
    [...panel.querySelectorAll('button')]
      .find((button) => button.textContent === 'Clear all filters')!
      .click();
    expect(element.filterModel).toEqual({});
    expect(changes).toHaveBeenCalledTimes(2);
    expect(panel.querySelector('details.is-active')).toBeNull();
  });

  it('hosts custom panels and refuses duplicate ids', () => {
    const calls: string[] = [];
    const panel = {
      id: 'help',
      label: 'Help',
      render: (container: HTMLElement) => {
        calls.push('render');
        container.textContent = 'Hello';
      },
      onOpen: () => calls.push('open'),
      onClose: () => calls.push('close'),
      destroy: () => calls.push('destroy'),
    };
    const element = mount({ sideBar: { panels: ['columns', panel] } });
    element.openToolPanel('help');
    element.refreshToolPanel('help');
    element.closeToolPanel();
    element.remove();
    expect(calls).toEqual(['render', 'open', 'render', 'close', 'destroy']);
    const failed = vi.fn();
    document.body.addEventListener('war-error', failed, { once: true });
    mount({ sideBar: { panels: [panel, panel] } });
    expect(failed).toHaveBeenCalled();
  });
});

describe('commands and palette (GRID-A22-F21, F22)', () => {
  it('matches with gaps and formats shortcuts', () => {
    expect(commandScore('hd st', 'Hide Status')).toBeGreaterThanOrEqual(0);
    expect(commandScore('xyz', 'Hide Status')).toBe(-1);
    expect(
      matchesShortcut(
        'Ctrl+Shift+D',
        new KeyboardEvent('keydown', {
          key: 'D',
          ctrlKey: true,
          shiftKey: true,
        }),
      ),
    ).toBe(true);
    expect(formatShortcut('Ctrl+d')).toBe('Ctrl+D');
  });

  it('runs a command from the palette and lists it first next time', () => {
    const executed = vi.fn();
    const element = mount({ commandPalette: true });
    element.addEventListener('war-command-execute', (event) => {
      executed((event as CustomEvent<{ id: string; source: string }>).detail);
    });
    const cell = element.querySelector<HTMLElement>('[role=gridcell]')!;
    cell.focus();
    key(cell, 'k', { ctrlKey: true });
    const input = element.querySelector<HTMLInputElement>('.wg-palette input')!;
    expect(document.activeElement).toBe(input);
    input.value = 'hd st';
    input.dispatchEvent(new Event('input'));
    const first = element.querySelector('.wg-palette [role=option]')!;
    expect(first.textContent).toContain('Hide Status');
    expect(first.textContent).toContain('Columns');
    key(input, 'Enter');
    expect(hiddenIds(element)).toEqual(['status']);
    expect(executed).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'column.hide:status', source: 'palette' }),
    );
    expect(element.querySelector('.wg-palette')).toBeNull();
    element.executeCommand('density.compact');
    element.openCommandPalette();
    const recent = element.querySelector('.wg-palette [role=option]')!;
    expect(recent.textContent).toContain('Compact');
    expect(recent.textContent).toContain('Recent');
    key(element.querySelector('.wg-palette input')!, 'Escape');
    expect(element.querySelector('.wg-palette')).toBeNull();
  });

  it('shares a command between menu, toolbar, shortcut and palette', () => {
    const run = vi.fn();
    let on = false;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const element = mount({
      commands: [
        {
          id: 'row.flag',
          label: 'Flag row',
          shortcut: 'Ctrl+Shift+F',
          isEnabled: () => on,
          run,
        },
      ],
      contextMenu: () => [{ id: 'flag', label: '', command: 'row.flag' }],
      toolbar: { items: [{ id: 'flag', command: 'row.flag' }] },
    });
    const button = element.querySelector<HTMLButtonElement>(
      '.wg-toolbar [data-item=flag]',
    )!;
    expect(button.textContent).toBe('Flag row');
    expect(button.disabled).toBe(true);
    const cell = element.querySelector<HTMLElement>('[role=gridcell]')!;
    key(cell, 'F', { ctrlKey: true, shiftKey: true });
    expect(element.executeCommand('row.flag')).toBe(false);
    expect(run).not.toHaveBeenCalled();
    on = true;
    key(cell, 'F', { ctrlKey: true, shiftKey: true });
    expect(run).toHaveBeenCalledTimes(1);
    key(cell, 'F10', { shiftKey: true });
    const item = document.querySelector<HTMLElement>(
      '[role=menu] [data-item=flag]',
    )!;
    expect(item.textContent).toContain('Flag row');
    expect(item.textContent).toContain('Ctrl+Shift+F');
    item.click();
    expect(run).toHaveBeenCalledTimes(2);
    element.registerCommand({
      id: 'other',
      label: 'Other',
      shortcut: 'Ctrl+Shift+F',
      run,
    });
    expect(warn).toHaveBeenCalled();
    expect(element.unregisterCommand('other')).toBe(true);
    warn.mockRestore();
  });
});

describe('texts and state (GRID-A22-F24, F25)', () => {
  it('translates the sidebar and the palette', () => {
    const element = mount({
      locale: 'es',
      sideBar: { defaultPanel: 'filters' },
      commandPalette: true,
    });
    expect(
      [...element.querySelectorAll('[role=tab]')].map((tab) => tab.textContent),
    ).toEqual(['Columnas', 'Filtros']);
    expect(element.querySelector('.wg-side-panel')!.textContent).toContain(
      'Quitar todos los filtros',
    );
    element.openCommandPalette();
    expect(element.querySelector('.wg-palette')!.textContent).toContain(
      'Ocultar Status',
    );
  });

  it('applies partial state and ignores other versions', () => {
    const element = mount({ sideBar: true });
    element.applyChromeState({ density: 'compact' });
    expect(element.getAttribute('data-war-density')).toBe('compact');
    element.applyChromeState({ sideBar: { open: 'filters', width: 300 } });
    expect(element.getChromeState()).toMatchObject({
      version: 1,
      density: 'compact',
      sideBar: { open: 'filters', width: 300 },
    });
    element.applyChromeState({ version: 9, density: 'comfortable' } as never);
    expect(element.getChromeState().density).toBe('compact');
  });

  it('writes after a pause and restores on the next load', () => {
    vi.useFakeTimers();
    const persistence = { key: 'test-chrome', storage: 'session' } as const;
    const element = mount({ sideBar: true, persistence });
    element.openToolPanel('columns');
    expect(sessionStorage.getItem('test-chrome')).toBeNull();
    vi.advanceTimersByTime(350);
    expect(JSON.parse(sessionStorage.getItem('test-chrome')!)).toMatchObject({
      version: 1,
      sideBar: { open: 'columns' },
    });
    element.remove();
    const again = mount({ sideBar: true, persistence });
    expect(again.getOpenedToolPanel()).toBe('columns');
  });
});
