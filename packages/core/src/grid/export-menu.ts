import type { GridApi } from './create-grid.js';
import type { GridExportScope } from './csv-export.js';
import { importTable } from './csv-import.js';
import { getExportAdapters } from './export-adapters.js';
// The menu is there to export, so `runExport` does not wait for its code here.
import './export-run.js';
import type { ImportCommitMode } from './import-commit.js';
import { acceptedImportTypes, parseImportTable } from './import-parsers.js';
import { createGridLocale, type GridLocale } from './locale.js';

/** Message keys used by the menu; all live in the grid i18n catalog. */
export const exportMenuMessageKeys = [
  'exportMenu.button',
  'exportMenu.exportAs',
  'exportMenu.scope',
  'exportMenu.scope.visible',
  'exportMenu.scope.filtered',
  'exportMenu.scope.all',
  'exportMenu.scope.selected',
  'exportMenu.selectedDisabled',
  'exportMenu.import',
  'exportMenu.print',
] as const;

export type ExportMenuItem =
  | { readonly kind: 'export'; readonly id: string; readonly label: string }
  | {
      readonly kind: 'scope';
      readonly id: GridExportScope;
      readonly label: string;
      readonly checked: boolean;
      readonly disabled: boolean;
    }
  | { readonly kind: 'import'; readonly id: 'import'; readonly label: string }
  | { readonly kind: 'print'; readonly id: 'print'; readonly label: string };

export type ExportMenuEvent =
  | { readonly type: 'export'; readonly format: string; readonly scope: GridExportScope; readonly rowCount: number; readonly fileName: string; readonly text?: string; readonly blob?: Blob }
  | { readonly type: 'import'; readonly fileName: string; readonly rows: number }
  | { readonly type: 'print'; readonly scope: GridExportScope }
  | { readonly type: 'error'; readonly error: unknown };

export interface ExportMenuOptions {
  /** Adapter ids to show, in this order. Default: every registered adapter. Unknown ids are skipped. */
  readonly formats?: readonly string[];
  /** Scope radio group. Default true. */
  readonly showScope?: boolean;
  /** Import entry. Default true. */
  readonly showImport?: boolean;
  /** Print entry. Default true. */
  readonly showPrint?: boolean;
  /** Initial scope. Default 'visible'. */
  readonly scope?: GridExportScope;
  /** Called for each entry after its text and attributes are set; may change the element. */
  readonly renderItem?: (item: ExportMenuItem, element: HTMLElement) => void;
  readonly locale?: GridLocale;
  /** Per-key overrides of the catalog text. */
  readonly messages?: Readonly<Record<string, string>>;
  /** `runExport` output. Default 'download'; use 'blob' or 'string' to receive the file. */
  readonly output?: 'download' | 'blob' | 'string';
  /** Replaces the default import (parse, map, `commitImport`). */
  readonly onImport?: (file: File) => void | Promise<void>;
  readonly importMode?: ImportCommitMode;
  readonly onEvent?: (event: ExportMenuEvent) => void;
}

export interface ExportMenu {
  readonly element: HTMLElement;
  open(): void;
  close(): void;
  update(options: Partial<ExportMenuOptions>): void;
  destroy(): void;
}

let counter = 0;

/** Framework-free export / import / print menu button (APG menu button pattern). */
export function createExportMenu<TRow extends object>(
  grid: GridApi<TRow>,
  initial: ExportMenuOptions = {},
  doc: Document = document,
): ExportMenu {
  let options: ExportMenuOptions = { ...initial };
  const fallbackLocale = createGridLocale({ onWarning: () => undefined });
  const uid = `war-export-menu-${++counter}`;
  let scope: GridExportScope = options.scope ?? 'visible';
  let isOpen = false;

  const wrap = doc.createElement('span');
  wrap.style.cssText = 'position:relative;display:inline-block';
  const button = doc.createElement('button');
  button.type = 'button';
  button.id = `${uid}-button`;
  button.setAttribute('aria-haspopup', 'menu');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', `${uid}-menu`);
  const menu = doc.createElement('div');
  menu.id = `${uid}-menu`;
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-labelledby', button.id);
  menu.hidden = true;
  menu.style.cssText =
    'position:absolute;z-index:10;box-sizing:border-box;min-inline-size:12rem;overflow:auto;padding:var(--war-space-xs);background:var(--war-color-surface);color:var(--war-color-on-surface);border:1px solid var(--war-color-border);border-radius:var(--war-radius-md);box-shadow:var(--war-shadow-md, none)';
  const file = doc.createElement('input');
  file.type = 'file';
  file.hidden = true;
  file.tabIndex = -1;
  file.setAttribute('aria-hidden', 'true');
  wrap.append(button, menu, file);

  const text = (key: string, params?: Record<string, string | number>): string => {
    const override = options.messages?.[key];
    if (override !== undefined)
      return override.replace(/\{(\w+)\}/gu, (_m, k: string) => String(params?.[k] ?? `{${k}}`));
    return (options.locale ?? fallbackLocale).t(key, params);
  };

  const items = (): HTMLElement[] =>
    [...menu.querySelectorAll<HTMLElement>('[role^="menuitem"]')].filter(
      (el) => el.getAttribute('aria-disabled') !== 'true' || el.dataset['focusable'] === 'true',
    );

  const emit = (event: ExportMenuEvent) => options.onEvent?.(event);

  const focusItem = (el: HTMLElement | undefined) => {
    if (!el) return;
    for (const item of menu.querySelectorAll<HTMLElement>('[role^="menuitem"]'))
      item.tabIndex = item === el ? 0 : -1;
    el.focus();
  };

  const build = () => {
    button.textContent = text('exportMenu.button');
    menu.replaceChildren();
    const make = (item: ExportMenuItem, role: string): HTMLElement => {
      const el = doc.createElement('div');
      el.setAttribute('role', role);
      el.tabIndex = -1;
      el.textContent = item.label;
      el.dataset['id'] = item.id;
      el.style.cssText = 'padding:var(--war-space-sm) var(--war-space-md);cursor:pointer;white-space:nowrap';
      return el;
    };
    const selected = grid.getSelectedCount();
    const adapters = getExportAdapters();
    const byId = new Map(adapters.map((a) => [a.id, a]));
    const chosen = options.formats
      ? options.formats.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []))
      : adapters;
    for (const adapter of chosen) {
      const item: ExportMenuItem = {
        kind: 'export',
        id: adapter.id,
        label: text('exportMenu.exportAs', { format: adapter.label }),
      };
      const el = make(item, 'menuitem');
      el.dataset['kind'] = 'export';
      options.renderItem?.(item, el);
      menu.append(el);
    }
    if (options.showScope !== false) {
      const group = doc.createElement('div');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', text('exportMenu.scope'));
      group.dataset['scopeGroup'] = 'true';
      group.style.cssText = 'border-block-start:1px solid var(--war-color-border-subtle);margin-block-start:var(--war-space-xs);padding-inline-start:var(--war-space-sm)';
      if (scope === 'selected' && selected === 0) scope = 'visible';
      for (const id of ['visible', 'filtered', 'all', 'selected'] as const) {
        const disabled = id === 'selected' && selected === 0;
        const item: ExportMenuItem = {
          kind: 'scope',
          id,
          label: text(`exportMenu.scope.${id}`),
          checked: scope === id,
          disabled,
        };
        const el = make(item, 'menuitemradio');
        el.dataset['kind'] = 'scope';
        el.setAttribute('aria-checked', String(item.checked));
        if (disabled) {
          const hint = doc.createElement('span');
          hint.id = `${uid}-hint`;
          hint.textContent = text('exportMenu.selectedDisabled');
          hint.style.cssText = 'position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%)';
          el.setAttribute('aria-disabled', 'true');
          el.setAttribute('aria-describedby', hint.id);
          el.title = hint.textContent;
          el.dataset['focusable'] = 'true';
          el.style.opacity = '0.6';
          el.style.cursor = 'not-allowed';
          el.append(hint);
        }
        options.renderItem?.(item, el);
        group.append(el);
      }
      menu.append(group);
    }
    for (const [flag, kind, key] of [
      [options.showImport !== false, 'import', 'exportMenu.import'],
      [options.showPrint !== false, 'print', 'exportMenu.print'],
    ] as const) {
      if (!flag) continue;
      const item: ExportMenuItem = { kind, id: kind, label: text(key) } as ExportMenuItem;
      const el = make(item, 'menuitem');
      el.dataset['kind'] = kind;
      if (kind === 'import') el.title = acceptedImportTypes().join(', ');
      options.renderItem?.(item, el);
      menu.append(el);
    }
    for (const el of menu.querySelectorAll<HTMLElement>('[role^="menuitem"]'))
      el.tabIndex = -1;
  };

  const place = () => {
    const rtl =
      doc.defaultView?.getComputedStyle(wrap).direction === 'rtl' ||
      wrap.closest('[dir]')?.getAttribute('dir') === 'rtl';
    menu.dataset['dir'] = rtl ? 'rtl' : 'ltr';
    menu.style.insetBlockStart = '100%';
    menu.style.insetInlineStart = '0';
    menu.style.insetInlineEnd = '';
    menu.style.maxInlineSize = 'calc(100vw - 16px)';
    // Mirror the anchor edge in RTL, then keep the menu inside the viewport.
    if (rtl) {
      menu.style.insetInlineStart = '';
      menu.style.insetInlineEnd = '0';
    }
    const vw = doc.documentElement.clientWidth || doc.defaultView?.innerWidth || 0;
    if (!vw || menu.getBoundingClientRect().width === 0) return;
    const r = menu.getBoundingClientRect();
    let shift = 0;
    if (r.left < 8) shift = 8 - r.left;
    else if (r.right > vw - 8) shift = vw - 8 - r.right;
    if (shift) menu.style.translate = `${shift}px 0`;
  };

  const open = (focus: 'first' | 'last' | 'none' = 'first') => {
    if (isOpen) return;
    build();
    isOpen = true;
    menu.hidden = false;
    menu.style.translate = '';
    button.setAttribute('aria-expanded', 'true');
    place();
    const list = items();
    if (focus === 'first') focusItem(list[0]);
    if (focus === 'last') focusItem(list[list.length - 1]);
  };
  const close = (returnFocus = false) => {
    if (!isOpen) return;
    isOpen = false;
    menu.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (returnFocus) button.focus();
  };

  const activate = async (el: HTMLElement) => {
    if (el.getAttribute('aria-disabled') === 'true') return;
    const kind = el.dataset['kind'];
    const id = el.dataset['id'] ?? '';
    if (kind === 'scope') {
      scope = id as GridExportScope;
      for (const r of menu.querySelectorAll<HTMLElement>('[role="menuitemradio"]'))
        r.setAttribute('aria-checked', String(r === el));
      return; // radio choice keeps the menu open
    }
    close(true);
    try {
      if (kind === 'export') {
        const result = await grid.runExport({
          format: id,
          scope,
          output: options.output ?? 'download',
        });
        emit({ type: 'export', format: id, scope, rowCount: result.rowCount, fileName: result.fileName, text: result.text, blob: result.blob });
      } else if (kind === 'print') {
        await grid.print({ scope });
        emit({ type: 'print', scope });
      } else if (kind === 'import') {
        file.value = '';
        file.accept = '';
        file.click();
      }
    } catch (error) {
      emit({ type: 'error', error });
    }
  };

  file.addEventListener('change', () => {
    const chosen = file.files?.[0];
    if (!chosen) return;
    void (async () => {
      try {
        if (options.onImport) {
          await options.onImport(chosen);
          return;
        }
        const table = await parseImportTable({
          file: new Uint8Array(await chosen.arrayBuffer()),
          fileName: chosen.name,
          mimeType: chosen.type,
        });
        const { importedRows } = importTable(
          grid.getColumns(),
          table,
        );
        grid.commitImport(importedRows as unknown as TRow[], {
          mode: options.importMode ?? 'append',
        });
        emit({ type: 'import', fileName: chosen.name, rows: importedRows.length });
      } catch (error) {
        emit({ type: 'error', error });
      }
    })();
  });

  button.addEventListener('click', () => (isOpen ? close() : open('first')));
  button.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open('first');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      open('last');
    }
  });
  menu.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('[role^="menuitem"]');
    if (el) void activate(el);
  });
  menu.addEventListener('keydown', (e) => {
    const list = items();
    const current = list.indexOf(doc.activeElement as HTMLElement);
    const go = (i: number) => {
      e.preventDefault();
      focusItem(list[(i + list.length) % list.length]);
    };
    switch (e.key) {
      case 'ArrowDown': return go(current + 1);
      case 'ArrowUp': return go(current < 0 ? list.length - 1 : current - 1);
      case 'Home': return go(0);
      case 'End': return go(list.length - 1);
      case 'Escape':
        e.preventDefault();
        return close(true);
      case 'Tab':
        return close();
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (current >= 0) void activate(list[current]!);
        return;
    }
  });
  const onDocPointer = (e: Event) => {
    if (isOpen && !wrap.contains(e.target as Node)) close();
  };
  doc.addEventListener('pointerdown', onDocPointer);
  const release = grid.onDispose?.(() => destroy());

  build();
  function destroy() {
    doc.removeEventListener('pointerdown', onDocPointer);
    release?.();
    wrap.remove();
  }
  return {
    element: wrap,
    open: () => open('first'),
    close: () => close(true),
    update(next) {
      options = { ...options, ...next };
      if (next.scope) scope = next.scope;
      build();
      if (isOpen) {
        place();
        focusItem(items()[0]);
      }
    },
    destroy,
  };
}
