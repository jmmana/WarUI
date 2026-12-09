import type { ColumnDef, GridApi } from './create-grid.js';
import { gridEnglishCatalog, type GridMessageCatalog } from './locale.js';
import type { ImportCommitMode, ImportCommitSummary } from './import-commit.js';
import { getImportParsers } from './import-parsers.js';
import {
  validateImport,
  type ImportReport,
  type ValidatedImportColumn,
} from './import-validation.js';
import { sanitizeGridImport } from './safe-import.js';

/**
 * GRID-A20-F28: load data by dropping a file on the grid. Framework-free DOM
 * helper over the import pipeline (parsers, mapping, validation, safe-import
 * guards, commitImport). The grid itself only gains `notifyFileDrop`, which
 * emits the cancelable `fileDrop` event.
 */
export interface GridFileDropEvent {
  readonly file: File;
  readonly defaultPrevented: boolean;
  /** Skips the default load; the handler processes the file itself. */
  preventDefault(): void;
}

export interface GridFileDropOptions<
  TRow extends object = Record<string, unknown>,
> {
  /** Extensions (`.csv`) and MIME types (`text/csv`). Default: every registered import parser. */
  readonly accept?: readonly string[];
  /** Largest file in bytes, checked before the file is read. Default 10485760 (the safe-import limit). */
  readonly maxSize?: number;
  /** Show the overlay while a file is dragged over a non-empty grid. Default true. */
  readonly overlay?: boolean;
  /** Several files at once: reject them all (default) or load the first accepted one. */
  readonly onMultiple?: 'reject' | 'first';
  /** `append` (default) or `replace`. */
  readonly mode?: Extract<ImportCommitMode, 'append' | 'replace'>;
  /** Replaces the built-in parsing: return the rows for the file. */
  readonly parseFile?: (
    file: File,
  ) => Promise<readonly TRow[]> | readonly TRow[];
  /** Columns used for header mapping and validation. Default: the grid columns. */
  readonly columns?: readonly ValidatedImportColumn[];
  /** Localized strings, keys `fileDrop.*` (see `gridEnglishCatalog`). */
  readonly messages?: GridMessageCatalog;
  readonly onLoaded?: (summary: ImportCommitSummary, file: File) => void;
  readonly onRejected?: (reason: GridFileDropRejection) => void;
}

export type GridFileDropRejectionCode =
  | 'folder'
  | 'multiple'
  | 'type'
  | 'size'
  | 'empty'
  | 'parse'
  | 'invalid'
  | 'rejected';

export interface GridFileDropRejection {
  readonly code: GridFileDropRejectionCode;
  readonly message: string;
  readonly fileName?: string;
  readonly report?: ImportReport;
}

export interface GridFileDropHandle {
  /** The drop zone element (also holds the live regions). */
  readonly element: HTMLElement;
  /** Opens the browser file picker. */
  open(): void;
  /** Runs the same path as a drop; resolves when finished. */
  loadFile(file: File): Promise<boolean>;
  /** Replaces the options in place (accept, size, mode, parseFile ...). */
  update(options: Partial<GridFileDropOptions<never>>): void;
  destroy(): void;
}

const DEFAULT_MAX = 10485760;

const fmt = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/gu, (_, key: string) =>
    String(values[key] ?? ''),
  );

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${Math.round((bytes / 1024) * 10) / 10} KB`;
  return `${Math.round((bytes / 1048576) * 10) / 10} MB`;
}

function defaultAccept(): string[] {
  return getImportParsers().flatMap((p) => [
    ...p.extensions.map((e) => `.${e.replace(/^\./u, '').toLowerCase()}`),
    ...p.mimeTypes.map((m) => m.toLowerCase()),
  ]);
}

function matchesAccept(file: File, accept: readonly string[]): boolean {
  const name = file.name.toLowerCase();
  const mime = file.type.split(';')[0]?.trim().toLowerCase() ?? '';
  return accept.some((raw) => {
    const token = raw.trim().toLowerCase();
    if (token.startsWith('.')) return name.endsWith(token);
    if (token.endsWith('/*')) return mime.startsWith(token.slice(0, -1));
    return mime !== '' && mime === token;
  });
}

function isDirectory(item: DataTransferItem): boolean {
  const entry = (
    item as DataTransferItem & {
      webkitGetAsEntry?: () => { isDirectory: boolean } | null;
    }
  ).webkitGetAsEntry?.();
  return entry?.isDirectory === true;
}

export function attachFileDrop<TRow extends object>(
  grid: GridApi<TRow>,
  target: HTMLElement,
  initial: GridFileDropOptions<TRow> = {},
): GridFileDropHandle {
  let options = initial;
  const doc = target.ownerDocument;
  const t = (key: string, values: Record<string, string | number> = {}) =>
    fmt(
      options.messages?.[key] ??
        (gridEnglishCatalog as GridMessageCatalog)[key] ??
        key,
      values,
    );
  const accepted = () =>
    options.accept?.length ? options.accept : defaultAccept();
  const limit = () => options.maxSize ?? DEFAULT_MAX;
  const types = () => accepted().join(', ');

  if (getComputedStyle(target).position === 'static')
    target.style.position = 'relative';
  const root = doc.createElement('div');
  root.className = 'war-grid-file-drop';
  root.dataset.warFileDrop = '';
  const zone = doc.createElement('div');
  zone.className = 'war-grid-file-drop-zone';
  const title = doc.createElement('p');
  const hint = doc.createElement('p');
  const browse = doc.createElement('button');
  browse.type = 'button';
  const input = doc.createElement('input');
  input.type = 'file';
  input.hidden = true;
  input.tabIndex = -1;
  input.setAttribute('aria-hidden', 'true');
  const status = doc.createElement('p');
  status.setAttribute('role', 'status');
  const alert = doc.createElement('p');
  alert.setAttribute('role', 'alert');
  zone.append(title, hint, browse, status, alert, input);
  root.append(zone);
  target.append(root);

  const css = (el: HTMLElement, rules: Record<string, string>) =>
    Object.assign(el.style, rules);
  css(root, {
    position: 'absolute',
    inset: '0',
    zIndex: '5',
    pointerEvents: 'none',
  });
  css(zone, {
    position: 'absolute',
    inset: '0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '16px',
    textAlign: 'center',
    boxSizing: 'border-box',
    border: '2px dashed var(--war-color-primary, currentColor)',
    background: 'var(--war-color-surface, Canvas)',
    color: 'var(--war-color-on-surface, CanvasText)',
    font: 'inherit',
  });
  for (const p of [title, hint, status, alert]) p.style.margin = '0';
  title.style.fontWeight = '600';
  css(browse, {
    font: 'inherit',
    padding: '6px 14px',
    cursor: 'pointer',
    border: '1px solid var(--war-color-primary, currentColor)',
    borderRadius: '6px',
    background: 'var(--war-color-primary, ButtonFace)',
    color: 'var(--war-color-on-primary, ButtonText)',
  });

  let dragging = false;
  let busy = false;
  const render = () => {
    const empty = grid.getRowCount() === 0;
    const showZone = empty || (dragging && options.overlay !== false);
    zone.style.display = showZone ? 'flex' : 'none';
    // Keep the status/alert regions mounted even when the zone is hidden.
    for (const p of [status, alert]) {
      if (!showZone && p.textContent) {
        root.append(p);
        css(p, {
          position: 'absolute',
          bottom: '8px',
          left: '8px',
          right: '8px',
          padding: '4px 8px',
          pointerEvents: 'auto',
          background: 'var(--war-color-surface, Canvas)',
          color: 'var(--war-color-on-surface, CanvasText)',
          border: '1px solid var(--war-color-primary, currentColor)',
          borderRadius: '6px',
        });
      } else if (showZone && p.parentElement === root) {
        zone.append(p);
        p.removeAttribute('style');
        p.style.margin = '0';
      }
    }
    title.textContent =
      dragging && !empty ? t('fileDrop.overlay') : t('fileDrop.title');
    hint.textContent = t('fileDrop.hint', {
      types: types(),
      size: formatFileSize(limit()),
    });
    browse.textContent = t('fileDrop.browse');
    browse.style.display = dragging && !empty ? 'none' : '';
    root.style.pointerEvents = showZone ? 'auto' : 'none';
    input.accept = accepted().join(',');
    zone.style.borderStyle = dragging ? 'solid' : 'dashed';
  };
  const stop = grid.subscribe((s) => s.version, render);

  const reject = (rejection: GridFileDropRejection): false => {
    status.textContent = '';
    alert.textContent = `${rejection.message} ${t('fileDrop.unchanged')}`;
    options.onRejected?.(rejection);
    render();
    return false;
  };

  const columnsOf = (): ValidatedImportColumn[] =>
    options.columns
      ? [...options.columns]
      : grid.getColumns().map((c: ColumnDef<TRow>) => ({
          id: c.id,
          field: (c as { field?: string }).field ?? c.id,
          header: typeof c.header === 'string' ? c.header : c.id,
        }));

  async function loadFile(file: File): Promise<boolean> {
    if (busy) return false;
    alert.textContent = '';
    status.textContent = '';
    const name = file.name;
    if (!options.parseFile && !matchesAccept(file, accepted()))
      return reject({
        code: 'type',
        fileName: name,
        message: t('fileDrop.error.type', { name, types: types() }),
      });
    if (file.size > limit())
      return reject({
        code: 'size',
        fileName: name,
        message: t('fileDrop.error.size', {
          name,
          size: formatFileSize(file.size),
          max: formatFileSize(limit()),
        }),
      });
    if (file.size === 0)
      return reject({
        code: 'empty',
        fileName: name,
        message: t('fileDrop.error.empty', { name }),
      });
    if (grid.notifyFileDrop(file)) return false;
    busy = true;
    status.textContent = t('fileDrop.loading', { name });
    try {
      let rows: readonly TRow[];
      if (options.parseFile) {
        try {
          rows = await options.parseFile(file);
        } catch (error) {
          return reject({
            code: 'parse',
            fileName: name,
            message: t('fileDrop.error.parse', {
              name,
              reason: error instanceof Error ? error.message : String(error),
            }),
          });
        }
      } else {
        const buffer = await file.arrayBuffer();
        let imported;
        try {
          imported = await validateImport(columnsOf(), {
            file: buffer,
            fileName: name,
            mimeType: file.type,
            onInvalid: 'reject',
          });
        } catch (error) {
          return reject({
            code: 'parse',
            fileName: name,
            message: t('fileDrop.error.parse', {
              name,
              reason: error instanceof Error ? error.message : String(error),
            }),
          });
        }
        const report = imported.getImportReport();
        if (report.invalidCount > 0) {
          const first = report.errors[0];
          return reject({
            code: 'invalid',
            fileName: name,
            report,
            message: t('fileDrop.error.invalid', {
              name,
              count: report.invalidCount,
              line: first?.line ?? 0,
              column: first?.column ?? '',
              message: first?.message ?? '',
            }),
          });
        }
        rows = imported.importedRows as unknown as TRow[];
      }
      const safe = sanitizeGridImport<TRow>(rows, {
        maxBytes: Math.max(limit() * 4, DEFAULT_MAX),
      });
      if (!safe.ok)
        return reject({
          code: 'rejected',
          fileName: name,
          message: t('fileDrop.error.rejected', { reason: safe.message }),
        });
      const summary = grid.commitImport(safe.rows, {
        mode: options.mode ?? 'append',
      });
      status.textContent = t('fileDrop.success', {
        count: summary.inserted + summary.updated,
        name,
      });
      options.onLoaded?.(summary, file);
      return true;
    } catch (error) {
      return reject({
        code: 'rejected',
        fileName: name,
        message: t('fileDrop.error.rejected', {
          reason: error instanceof Error ? error.message : String(error),
        }),
      });
    } finally {
      busy = false;
      render();
    }
  }

  const hasFiles = (event: DragEvent) =>
    Array.from(event.dataTransfer?.types ?? []).includes('Files');
  let depth = 0;
  const onEnter = (event: DragEvent) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    depth += 1;
    dragging = true;
    render();
  };
  const onOver = (event: DragEvent) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
  };
  const onLeave = () => {
    depth = Math.max(0, depth - 1);
    if (depth === 0) {
      dragging = false;
      render();
    }
  };
  const onDrop = (event: DragEvent) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    depth = 0;
    dragging = false;
    const dt = event.dataTransfer;
    const items = Array.from(dt?.items ?? []);
    const files = Array.from(dt?.files ?? []);
    if (items.some(isDirectory)) {
      reject({ code: 'folder', message: t('fileDrop.error.folder') });
      return;
    }
    if (files.length > 1) {
      if (options.onMultiple === 'first') {
        const first = files.find(
          (f) => options.parseFile || matchesAccept(f, accepted()),
        );
        if (first) void loadFile(first);
        else
          reject({
            code: 'type',
            message: t('fileDrop.error.type', {
              name: files[0]?.name ?? '',
              types: types(),
            }),
          });
        return;
      }
      reject({ code: 'multiple', message: t('fileDrop.error.multiple') });
      return;
    }
    if (files[0]) void loadFile(files[0]);
  };
  // Listen on the target so a drop over the grid and over the zone both work.
  target.addEventListener('dragenter', onEnter);
  target.addEventListener('dragover', onOver);
  target.addEventListener('dragleave', onLeave);
  target.addEventListener('drop', onDrop);
  const onBrowse = () => input.click();
  const onChange = () => {
    const file = input.files?.[0];
    input.value = '';
    if (file) void loadFile(file);
  };
  browse.addEventListener('click', onBrowse);
  input.addEventListener('change', onChange);
  render();

  return {
    element: root,
    open: onBrowse,
    loadFile,
    update(next) {
      options = { ...options, ...(next as GridFileDropOptions<TRow>) };
      render();
    },
    destroy() {
      stop();
      target.removeEventListener('dragenter', onEnter);
      target.removeEventListener('dragover', onOver);
      target.removeEventListener('dragleave', onLeave);
      target.removeEventListener('drop', onDrop);
      browse.removeEventListener('click', onBrowse);
      input.removeEventListener('change', onChange);
      root.remove();
    },
  };
}
