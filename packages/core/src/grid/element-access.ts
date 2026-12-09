/**
 * Keyboard model, announcer and contrast support of `<war-grid>` (GRID-A23):
 * wrapping navigation, focus not obscured, selection and busy announcements,
 * a configurable live region, row headers, forced colors, target size and a
 * shortcut help dialog.
 */
import type { GridApi } from './create-grid.js';
import { gridForcedColorsCss, gridHighContrastCss } from './high-contrast.js';

export interface WarGridShortcut {
  readonly keys: string;
  readonly action: string;
}

export interface WarGridAccessOptions {
  /** Arrow keys at the end of a row continue on the next or previous row. */
  readonly wrapNavigation?: boolean;
  /** Pixels kept free above and below the focused cell when it is scrolled into view. */
  readonly scrollPaddingForFocus?: number;
  /** Speaks the number of selected rows after a selection change. */
  readonly announceSelection?: boolean;
  /** Speaks Loading and Loaded when the grid becomes busy. */
  readonly announceBusy?: boolean;
  /** The live region: politeness, debounce in ms and the text of each message. */
  readonly announcer?: {
    readonly politeness?: 'polite' | 'assertive';
    readonly debounce?: number;
    readonly format?: (message: string) => string;
  };
  /** Cells of this column are row headers (role=rowheader). */
  readonly rowHeaderField?: string;
  /** `emulate` applies the forced-colors rules without the media query. */
  readonly forcedColors?: 'auto' | 'emulate';
  /** `reduce` turns the transitions off, `full` keeps them; `auto` follows the system setting. */
  readonly reducedMotion?: 'auto' | 'reduce' | 'full';
  /** Alt+Shift+Arrow on a header moves its column, and the move is spoken. */
  readonly moveColumns?: boolean;
  /** The high-contrast rules for `theme="high-contrast"`. Defaults to true. */
  readonly highContrast?: boolean;
  /** Minimum size of the cells and header buttons: WCAG 2.5.8 (24 px) or 44 px. */
  readonly targetSize?: 'default' | 'minimum' | 'large';
  /** `?` or F1 opens a list of the keyboard shortcuts. Add your own rows here. */
  readonly shortcutHelp?:
    boolean | { readonly extra?: readonly WarGridShortcut[] };
}

export interface ElementAccessHost {
  readonly element: HTMLElement;
  readonly frame: HTMLElement;
  readonly gridElement: HTMLElement;
  readonly grid: GridApi<object>;
  readonly locale: () => string;
  readonly rtl: () => boolean;
  /** Moves the visible column at `from` to the place of the one at `to`. */
  readonly moveColumn?: (from: number, to: number, message: string) => void;
}

export interface ElementAccess {
  /** Speaks a message through the live region of the grid. */
  readonly announce: (message: string) => void;
  /** Moves the DOM focus to a cell: row -1 is the header row. */
  readonly focusCell: (row: number, col: number) => boolean;
  readonly getFocusedCell: () => { row: number; col: number } | undefined;
  readonly openHelp: () => void;
  readonly dispose: () => void;
}

const words = {
  en: {
    selected: (n: number) =>
      n === 1 ? '1 row selected' : `${n} rows selected`,
    none: 'Selection cleared',
    moved: (name: string, place: number, of: number) =>
      `${name} moved to position ${place} of ${of}`,
    loading: 'Loading',
    loaded: 'Loaded',
    help: 'Keyboard shortcuts',
    close: 'Close',
    keys: [
      ['Arrow keys', 'Move between cells'],
      ['Home / End', 'First or last cell of the row'],
      ['Ctrl+Home / Ctrl+End', 'First or last cell of the grid'],
      ['Page Up / Page Down', 'Move a page up or down'],
      ['Enter / F2', 'Edit the cell, or sort from a header'],
      ['Space', 'Select the row, or sort from a header'],
      ['Shift+Arrow on a header', 'Resize the column'],
      ['Alt+Shift+Arrow on a header', 'Move the column'],
    ],
  },
  es: {
    selected: (n: number) =>
      n === 1 ? '1 fila seleccionada' : `${n} filas seleccionadas`,
    none: 'Selección borrada',
    moved: (name: string, place: number, of: number) =>
      `${name} movida a la posición ${place} de ${of}`,
    loading: 'Cargando',
    loaded: 'Cargado',
    help: 'Atajos de teclado',
    close: 'Cerrar',
    keys: [
      ['Flechas', 'Moverse entre celdas'],
      ['Inicio / Fin', 'Primera o última celda de la fila'],
      ['Ctrl+Inicio / Ctrl+Fin', 'Primera o última celda de la tabla'],
      ['Re Pág / Av Pág', 'Subir o bajar una página'],
      ['Intro / F2', 'Editar la celda u ordenar desde un encabezado'],
      ['Espacio', 'Seleccionar la fila u ordenar desde un encabezado'],
      ['Mayús+Flecha en un encabezado', 'Cambiar el ancho de la columna'],
      ['Alt+Mayús+Flecha en un encabezado', 'Mover la columna'],
    ],
  },
};

let sequence = 0;
const injected = new WeakSet<Node>();

function cellAt(grid: HTMLElement, row: number, col: number) {
  const scope =
    row < 0
      ? grid.querySelector('.wg-head')
      : grid.querySelector(`.wg-row[data-row="${row}"]`);
  return scope?.querySelector<HTMLElement>(
    `[role=columnheader][data-col="${col}"],[role=gridcell][data-col="${col}"],[role=rowheader][data-col="${col}"]`,
  );
}

/** Where the DOM focus is, as row (-1 = header) and column indexes. */
function position(grid: HTMLElement, target: Element | null) {
  const cell = target?.closest<HTMLElement>(
    '[role=columnheader],[role=gridcell],[role=rowheader]',
  );
  if (!cell || !grid.contains(cell)) return undefined;
  const line = cell.closest<HTMLElement>('.wg-row');
  return {
    cell,
    row: line ? Number(line.dataset.row) : -1,
    col: Number(cell.dataset.col),
  };
}

export function mountElementAccess(
  options: WarGridAccessOptions,
  host: ElementAccessHost,
): ElementAccess {
  const { element, frame, gridElement, grid } = host;
  const doc = element.ownerDocument;
  const releases: (() => void)[] = [];
  const text = () => (host.locale().startsWith('es') ? words.es : words.en);
  const listen = <E extends Event>(
    target: EventTarget,
    type: string,
    handler: (event: E) => void,
    capture = false,
  ) => {
    target.addEventListener(type, handler as EventListener, capture);
    releases.push(() =>
      target.removeEventListener(type, handler as EventListener, capture),
    );
  };

  // Live region with configurable politeness and debounce (F12).
  const region = doc.createElement('div');
  region.className = 'wg-sr-only wg-live';
  region.setAttribute('role', 'status');
  region.setAttribute('aria-live', options.announcer?.politeness ?? 'polite');
  region.setAttribute('aria-atomic', 'true');
  frame.append(region);
  releases.push(() => region.remove());
  let timer: ReturnType<typeof setTimeout> | undefined;
  const announce = (message: string) => {
    const spoken = options.announcer?.format?.(message) ?? message;
    const delay = options.announcer?.debounce ?? 0;
    clearTimeout(timer);
    if (delay <= 0) region.textContent = spoken;
    else timer = setTimeout(() => (region.textContent = spoken), delay);
  };
  releases.push(() => clearTimeout(timer));

  const focusCell = (row: number, col: number): boolean => {
    const cell = cellAt(gridElement, row, col);
    if (!cell) return false;
    cell.focus();
    return true;
  };
  const current = () => position(gridElement, doc.activeElement);

  // Wrapping arrows (F03): the grid counts rows and columns from the DOM.
  if (options.wrapNavigation) {
    listen<KeyboardEvent>(
      gridElement,
      'keydown',
      (event) => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey) return;
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        if (event.shiftKey) return;
        if (event.target instanceof HTMLInputElement) return;
        const at = position(gridElement, event.target as Element);
        if (!at || at.row < 0) return;
        const forward = (event.key === 'ArrowRight') !== host.rtl();
        const columns = Number(gridElement.getAttribute('aria-colcount')) || 0;
        const rows = Number(gridElement.getAttribute('aria-rowcount')) - 1;
        const next =
          forward && at.col >= columns - 1 && at.row < rows - 1
            ? { row: at.row + 1, col: 0 }
            : !forward && at.col <= 0 && at.row > 0
              ? { row: at.row - 1, col: columns - 1 }
              : undefined;
        if (!next) return;
        event.stopPropagation();
        event.preventDefault();
        focusCell(next.row, next.col);
      },
      true,
    );
  }

  // Reduced motion (F19): the attribute switches the transitions of the styles off.
  if (options.reducedMotion && options.reducedMotion !== 'auto') {
    const value = options.reducedMotion === 'reduce' ? 'reduced' : 'full';
    const before = element.getAttribute('data-war-motion');
    element.setAttribute('data-war-motion', value);
    releases.push(() =>
      before === null
        ? element.removeAttribute('data-war-motion')
        : element.setAttribute('data-war-motion', before),
    );
  }

  // Keyboard alternative to dragging a column (F20).
  if (options.moveColumns && host.moveColumn) {
    listen<KeyboardEvent>(
      gridElement,
      'keydown',
      (event) => {
        if (!event.altKey || !event.shiftKey) return;
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        const at = position(gridElement, event.target as Element);
        if (!at || at.row !== -1) return;
        const columns = grid.getColumns();
        const to =
          at.col + ((event.key === 'ArrowRight') !== host.rtl() ? 1 : -1);
        event.preventDefault();
        event.stopPropagation();
        if (to < 0 || to >= columns.length) return;
        const moved = columns[at.col];
        // The grid is drawn again: the host speaks and focuses afterwards.
        host.moveColumn!(
          at.col,
          to,
          text().moved(
            String(moved?.header ?? moved?.id),
            to + 1,
            columns.length,
          ),
        );
      },
      true,
    );
  }

  // Focus not obscured (F04): keep a margin around the focused cell.
  const pad = options.scrollPaddingForFocus ?? 0;
  if (pad > 0) {
    listen<FocusEvent>(gridElement, 'focusin', (event) => {
      const at = position(gridElement, event.target as Element);
      if (!at || at.row < 0) return;
      const header = gridElement.querySelector<HTMLElement>('.wg-head');
      const top = at.cell.closest<HTMLElement>('.wg-row')?.offsetTop ?? 0;
      const floor = gridElement.scrollTop;
      const view = gridElement.clientHeight - (header?.offsetHeight ?? 0);
      if (top - pad < floor) gridElement.scrollTop = Math.max(0, top - pad);
      else if (top + at.cell.offsetHeight + pad > floor + view)
        gridElement.scrollTop = top + at.cell.offsetHeight + pad - view;
    });
  }

  // Selection and busy announcements (F10, F11).
  if (options.announceSelection)
    releases.push(
      grid.on('selection:changed', () => {
        const count = grid.getSelectedCount();
        announce(count ? text().selected(count) : text().none);
      }),
    );
  if (options.announceBusy) {
    const watch = new MutationObserver(() =>
      announce(
        gridElement.getAttribute('aria-busy') === 'true'
          ? text().loading
          : text().loaded,
      ),
    );
    watch.observe(gridElement, {
      attributes: true,
      attributeFilter: ['aria-busy'],
    });
    releases.push(() => watch.disconnect());
  }

  // Row headers (F31): the column's cells take role=rowheader after each draw.
  if (options.rowHeaderField) {
    const index = () =>
      grid.getColumns().findIndex((c) => c.id === options.rowHeaderField);
    const mark = () => {
      const col = index();
      if (col < 0) return;
      for (const cell of gridElement.querySelectorAll<HTMLElement>(
        `.wg-row [role=gridcell][data-col="${col}"]`,
      ))
        cell.setAttribute('role', 'rowheader');
    };
    const watch = new MutationObserver(mark);
    watch.observe(gridElement, { childList: true, subtree: true });
    mark();
    releases.push(() => watch.disconnect());
  }

  // Forced colors, high contrast (F17, F18) and target size (F26).
  if (options.forcedColors || options.highContrast !== false) {
    const root = element.getRootNode();
    const scope: Node =
      typeof ShadowRoot !== 'undefined' && root instanceof ShadowRoot
        ? root
        : doc.head;
    if (!injected.has(scope) || options.forcedColors === 'emulate') {
      const style = doc.createElement('style');
      style.setAttribute('data-war-grid-access', '');
      const nonce = doc
        .querySelector('style[data-war-grid-view]')
        ?.getAttribute('nonce');
      if (nonce) style.setAttribute('nonce', nonce);
      const selector = '[data-war-grid-host]';
      style.textContent =
        (options.highContrast !== false ? gridHighContrastCss(selector) : '') +
        gridForcedColorsCss(selector, {
          emulate: options.forcedColors === 'emulate',
        });
      scope.appendChild(style);
      injected.add(scope);
      if (options.forcedColors === 'emulate')
        releases.push(() => style.remove());
    }
  }
  if (options.targetSize && options.targetSize !== 'default') {
    frame.classList.add(`wg-target-${options.targetSize}`);
    releases.push(() =>
      frame.classList.remove(`wg-target-${options.targetSize}`),
    );
  }

  // Shortcut help (F27).
  let dialog: HTMLElement | undefined;
  let opener: Element | null = null;
  const closeHelp = () => {
    dialog?.remove();
    dialog = undefined;
    (opener as HTMLElement | null)?.focus?.();
  };
  const openHelp = () => {
    if (dialog) return;
    opener = doc.activeElement;
    const own =
      typeof options.shortcutHelp === 'object' ? options.shortcutHelp : {};
    const t = text();
    dialog = doc.createElement('div');
    dialog.className = 'wg-help';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    const title = doc.createElement('h2');
    title.id = `wg-help-${++sequence}`;
    title.textContent = t.help;
    dialog.setAttribute('aria-labelledby', title.id);
    const list = doc.createElement('dl');
    const rows: (readonly [string, string])[] = [
      ...t.keys.map((k) => [k[0] ?? '', k[1] ?? ''] as const),
      ...(own.extra ?? []).map((s) => [s.keys, s.action] as const),
    ];
    for (const [keys, action] of rows) {
      const term = doc.createElement('dt');
      const key = doc.createElement('kbd');
      key.textContent = keys;
      term.append(key);
      const detail = doc.createElement('dd');
      detail.textContent = action;
      list.append(term, detail);
    }
    const close = doc.createElement('button');
    close.type = 'button';
    close.textContent = t.close;
    close.addEventListener('click', closeHelp);
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeHelp();
      }
      if (event.key === 'Tab') {
        event.preventDefault();
        close.focus();
      }
    });
    dialog.append(title, list, close);
    frame.append(dialog);
    close.focus();
  };
  if (options.shortcutHelp)
    listen<KeyboardEvent>(gridElement, 'keydown', (event) => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === 'F1' || (event.key === '?' && !event.ctrlKey)) {
        event.preventDefault();
        openHelp();
      }
    });
  releases.push(() => dialog?.remove());

  return {
    announce,
    focusCell,
    getFocusedCell: () => {
      const at = current();
      return at && { row: at.row, col: at.col };
    },
    openHelp,
    dispose: () => {
      for (const release of releases.splice(0)) release();
    },
  };
}
