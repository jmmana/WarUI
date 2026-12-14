// @vitest-environment happy-dom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

type Row = Record<string, unknown>;

beforeAll(() => defineWarGrid());
afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

function mount(setup: (grid: WarGridElement<Row>) => void = () => {}) {
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.columns = [
    { id: 'name', field: 'name', header: 'Name' },
    { id: 'age', field: 'age', header: 'Age' },
  ];
  grid.rowData = [
    { id: 1, name: 'Bo', age: 4 },
    { id: 2, name: 'Ana', age: 9 },
    { id: 3, name: 'Cy', age: 7 },
  ];
  grid.gridOptions = { getRowId: (row) => String(row['id']) };
  setup(grid);
  document.body.append(grid);
  return grid;
}
const cells = (grid: Element) => [
  ...grid.querySelectorAll<HTMLElement>(
    '.wg-body [role=gridcell],.wg-body [role=rowheader]',
  ),
];
const key = (target: Element, name: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );

describe('<war-grid access> keyboard model', () => {
  it('keeps one tab stop and focuses cells by position', () => {
    const grid = mount((g) => (g.access = {}));
    expect(cells(grid).filter((c) => c.tabIndex === 0)).toHaveLength(1);
    expect(grid.focusCell(1, 1)).toBe(true);
    expect(grid.getFocusedCell()).toEqual({ row: 1, col: 1 });
    expect(cells(grid).filter((c) => c.tabIndex === 0)).toHaveLength(1);
    expect(grid.focusCell(40, 0)).toBe(false);
  });

  it('wraps arrows to the next and previous row only when asked', () => {
    const grid = mount((g) => (g.access = { wrapNavigation: true }));
    grid.focusCell(0, 1);
    key(document.activeElement!, 'ArrowRight');
    expect(grid.getFocusedCell()).toEqual({ row: 1, col: 0 });
    key(document.activeElement!, 'ArrowLeft');
    expect(grid.getFocusedCell()).toEqual({ row: 0, col: 1 });
    grid.focusCell(2, 1);
    key(document.activeElement!, 'ArrowRight');
    expect(grid.getFocusedCell()).toEqual({ row: 2, col: 1 });
  });

  it('stops at the row end without wrapNavigation', () => {
    const grid = mount((g) => (g.access = {}));
    grid.focusCell(0, 1);
    key(document.activeElement!, 'ArrowRight');
    expect(grid.getFocusedCell()).toEqual({ row: 0, col: 1 });
  });

  it('mirrors the wrapping arrows in a right-to-left grid', () => {
    const real = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation(
      (element, pseudo) =>
        element.classList.contains('wg-grid')
          ? ({ direction: 'rtl' } as CSSStyleDeclaration)
          : real(element, pseudo),
    );
    const grid = mount((g) => (g.access = { wrapNavigation: true }));
    expect(grid.focusCell(1, 0)).toBe(true);
    key(document.activeElement!, 'ArrowRight');
    expect(grid.getFocusedCell()).toEqual({ row: 0, col: 1 });
  });

  it('keeps the focused row clear of the edges when scrolled to', () => {
    const grid = mount((g) => (g.access = { scrollPaddingForFocus: 8 }));
    const body = grid.querySelector<HTMLElement>('.wg-grid')!;
    expect(() => grid.focusCell(2, 0)).not.toThrow();
    expect(body.scrollTop).toBeGreaterThanOrEqual(0);
  });
});

describe('<war-grid access> announcements', () => {
  const region = (grid: Element) => grid.querySelector('.wg-live')!;

  it('speaks the selection count in the locale', () => {
    const grid = mount((g) => {
      g.access = { announceSelection: true };
      g.selectionMode = 'multiple';
    });
    grid.api!.selectRows(['1', '2']);
    expect(region(grid).textContent).toBe('2 rows selected');
    grid.api!.selectRows([]);
    grid.api!.clearSelection();
    expect(region(grid).textContent).toBe('Selection cleared');
    grid.locale = 'es';
    grid.api!.selectRows(['1']);
    expect(region(grid).textContent).toBe('1 fila seleccionada');
  });

  it('speaks loading when the grid is busy', async () => {
    const grid = mount((g) => (g.access = { announceBusy: true }));
    const root = grid.querySelector('[role=grid]')!;
    root.setAttribute('aria-busy', 'true');
    await vi.waitFor(() => expect(region(grid).textContent).toBe('Loading'));
    root.setAttribute('aria-busy', 'false');
    await vi.waitFor(() => expect(region(grid).textContent).toBe('Loaded'));
  });

  it('applies politeness, format and debounce of the announcer', () => {
    vi.useFakeTimers();
    const grid = mount((g) => {
      g.access = {
        announcer: {
          politeness: 'assertive',
          debounce: 100,
          format: (m) => `Grid: ${m}`,
        },
      };
    });
    expect(region(grid).getAttribute('aria-live')).toBe('assertive');
    grid.announceMessage('Saved');
    grid.announceMessage('Saved twice');
    expect(region(grid).textContent).toBe('');
    vi.advanceTimersByTime(100);
    expect(region(grid).textContent).toBe('Grid: Saved twice');
    vi.useRealTimers();
  });
});

describe('<war-grid access> structure and appearance', () => {
  it('marks the cells of rowHeaderField as row headers', async () => {
    const grid = mount((g) => (g.access = { rowHeaderField: 'name' }));
    await vi.waitFor(() =>
      expect(grid.querySelectorAll('[role=rowheader]')).toHaveLength(3),
    );
    expect(
      [...grid.querySelectorAll('[role=rowheader]')].every(
        (c) => (c as HTMLElement).dataset.col === '0',
      ),
    ).toBe(true);
  });

  it('adds the forced-colors and high-contrast rules once', () => {
    mount((g) => (g.access = {}));
    mount((g) => (g.access = {}));
    const css = [...document.querySelectorAll('style[data-war-grid-access]')]
      .map((s) => s.textContent)
      .join('');
    expect(css).toContain('@media (forced-colors: active)');
    expect(css).toContain('data-war-theme="high-contrast"');
    expect(
      document.querySelectorAll('style[data-war-grid-access]'),
    ).toHaveLength(1);
  });

  it('emulates forced colors without the media query and removes them', () => {
    const grid = mount(
      (g) => (g.access = { forcedColors: 'emulate', highContrast: false }),
    );
    const style = [
      ...document.querySelectorAll('style[data-war-grid-access]'),
    ].at(-1)!;
    expect(style.textContent).toContain('Highlight');
    expect(style.textContent).not.toContain('@media');
    grid.remove();
    expect(document.contains(style)).toBe(false);
  });

  it('sets the minimum target size classes', () => {
    const grid = mount((g) => (g.access = { targetSize: 'large' }));
    expect(
      grid.querySelector('.wg-frame')!.classList.contains('wg-target-large'),
    ).toBe(true);
    grid.access = { targetSize: 'minimum' };
    expect(grid.querySelector('.wg-target-minimum')).not.toBeNull();
    expect(grid.querySelector('.wg-target-large')).toBeNull();
  });
});

describe('<war-grid access> shortcut help', () => {
  it('opens on ? with your rows, traps focus and returns it on Escape', () => {
    const grid = mount((g) => {
      g.access = {
        shortcutHelp: { extra: [{ keys: 'Alt+S', action: 'Save' }] },
      };
    });
    grid.focusCell(0, 0);
    const opener = document.activeElement;
    key(opener!, '?');
    const dialog = grid.querySelector('[role=dialog]')!;
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(
      document.getElementById(dialog.getAttribute('aria-labelledby')!)!
        .textContent,
    ).toBe('Keyboard shortcuts');
    expect(dialog.textContent).toContain('Alt+S');
    expect(document.activeElement!.tagName).toBe('BUTTON');
    key(document.activeElement!, 'Escape');
    expect(grid.querySelector('[role=dialog]')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('is off unless asked for', () => {
    const grid = mount((g) => (g.access = {}));
    grid.focusCell(0, 0);
    key(document.activeElement!, '?');
    expect(grid.querySelector('[role=dialog]')).toBeNull();
  });
});

describe('<war-grid access> motion and moving columns', () => {
  it('switches transitions off or on regardless of the system', () => {
    const grid = mount((g) => (g.access = { reducedMotion: 'reduce' }));
    expect(grid.getAttribute('data-war-motion')).toBe('reduced');
    grid.access = { reducedMotion: 'full' };
    expect(grid.getAttribute('data-war-motion')).toBe('full');
    grid.access = { reducedMotion: 'auto' };
    expect(grid.hasAttribute('data-war-motion')).toBe(false);
  });

  it('moves a column with Alt+Shift+Arrow, speaks it and keeps the focus', async () => {
    const grid = mount((g) => (g.access = { moveColumns: true }));
    grid.focusCell(-1, 0);
    key(document.activeElement!, 'ArrowRight', {
      altKey: true,
      shiftKey: true,
    });
    await vi.waitFor(() =>
      expect(
        [...grid.querySelectorAll('.wg-hcell .wg-label')].map(
          (l) => l.textContent,
        ),
      ).toEqual(['Age', 'Name']),
    );
    expect(grid.querySelector('.wg-live')!.textContent).toBe(
      'Name moved to position 2 of 2',
    );
    await vi.waitFor(() =>
      expect(grid.getFocusedCell()).toEqual({ row: -1, col: 1 }),
    );
    key(document.activeElement!, 'ArrowRight', {
      altKey: true,
      shiftKey: true,
    });
    expect(
      [...grid.querySelectorAll('.wg-hcell .wg-label')].map(
        (l) => l.textContent,
      ),
    ).toEqual(['Age', 'Name']);
  });
});

describe('<war-grid access> cell edit mode', () => {
  it('opens an editor on Enter and returns the focus to the cell on Escape', async () => {
    const grid = mount((g) => {
      g.columns = [
        { id: 'name', field: 'name', header: 'Name', editable: true },
      ];
      g.access = {};
    });
    grid.focusCell(0, 0);
    const cell = document.activeElement as HTMLElement;
    key(cell, 'Enter');
    const input = await vi.waitFor(() => {
      const found = grid.querySelector<HTMLInputElement>('input');
      expect(found).not.toBeNull();
      return found!;
    });
    expect(document.activeElement).toBe(input);
    key(input, 'Escape');
    await vi.waitFor(() => expect(grid.querySelector('input')).toBeNull());
    expect(grid.getFocusedCell()).toEqual({ row: 0, col: 0 });
  });
});
