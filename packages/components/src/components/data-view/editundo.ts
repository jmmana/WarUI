import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewEditing } from './edit.js';
import { forgetCreated } from './editcreate.js';

type Key = string | number;
type Item = Record<string, unknown>;

export interface WarDataViewHistoryEntry {
  label: string;
  undo(): boolean | void;
  redo(): boolean | void;
}

declare module './edit.js' {
  interface WarDataViewEditing {
    /** Record edits, creates, deletes and reorders. Ctrl+Z / Ctrl+Y. */
    undoRedo?: boolean;
    /** Maximum entries kept. Default 50. */
    historyLimit?: number;
    /** Show the history list. */
    historyPanel?: boolean;
    /** Forget history after a successful batch save. */
    clearHistoryOnSave?: boolean;
  }
}

interface UndoHost extends HTMLElement {
  editing?: WarDataViewEditing;
  data: unknown;
  keyField: string;
  announcement: string;
  getItemByKey?(key: Key): unknown;
  updateItems(item: Item, replace?: boolean): unknown;
  removeItems(keys: Key[]): unknown;
  requestUpdate(): void;
}

interface History {
  entries: WarDataViewHistoryEntry[];
  cursor: number;
  applying: boolean;
}
const histories = new WeakMap<object, History>();
const installed = new WeakSet<object>();

const historyOf = (host: object): History => {
  let history = histories.get(host);
  if (!history)
    histories.set(
      host,
      (history = { entries: [], cursor: 0, applying: false }),
    );
  return history;
};

const fire = (host: UndoHost, name: string, detail: unknown): void => {
  host.dispatchEvent(
    new CustomEvent(`war-${name}`, { detail, bubbles: true, composed: true }),
  );
};

const state = (host: UndoHost) => {
  const { entries, cursor } = historyOf(host);
  return {
    canUndo: cursor > 0,
    canRedo: cursor < entries.length,
    undoLabel: entries[cursor - 1]?.label,
    redoLabel: entries[cursor]?.label,
  };
};

const changed = (host: UndoHost, label?: string): void => {
  fire(host, 'history-change', { ...state(host), label });
  host.requestUpdate();
};

export const canUndo = (host: UndoHost): boolean => state(host).canUndo;
export const canRedo = (host: UndoHost): boolean => state(host).canRedo;

/** Records an action; drops the redo branch and the oldest overflow. */
export function recordHistory(
  host: UndoHost,
  entry: WarDataViewHistoryEntry,
): void {
  const history = historyOf(host);
  if (history.applying || !host.editing?.undoRedo) return;
  history.entries.length = history.cursor;
  history.entries.push(entry);
  const limit = host.editing.historyLimit ?? 50;
  while (history.entries.length > limit) history.entries.shift();
  history.cursor = history.entries.length;
  changed(host, entry.label);
}

function step(host: UndoHost, direction: 1 | -1): boolean {
  const history = historyOf(host);
  const at = direction === -1 ? history.cursor - 1 : history.cursor;
  const entry = history.entries[at];
  if (!entry) return false;
  history.applying = true;
  let result: boolean | void = true;
  try {
    result = direction === -1 ? entry.undo() : entry.redo();
  } finally {
    history.applying = false;
  }
  if (result === false) {
    history.entries.splice(at, 1);
    if (direction === -1) history.cursor -= 1;
    fire(host, 'history-conflict', { label: entry.label });
    host.announcement = `Cannot ${direction === -1 ? 'undo' : 'redo'}: ${entry.label} changed`;
    changed(host);
    return false;
  }
  history.cursor += direction;
  host.announcement = `${direction === -1 ? 'Undid' : 'Redid'}: ${entry.label}`;
  changed(host, entry.label);
  return true;
}

export const undo = (host: UndoHost): boolean => step(host, -1);
export const redo = (host: UndoHost): boolean => step(host, 1);

export function clearHistory(host: UndoHost): void {
  const history = historyOf(host);
  history.entries = [];
  history.cursor = 0;
  changed(host);
}

const rowsOf = (host: UndoHost): Item[] =>
  Array.isArray(host.data) ? [...(host.data as Item[])] : [];

function reinsert(host: UndoHost, items: Item[], indexes: number[]): void {
  const rows = rowsOf(host);
  const order = items
    .map((item, i) => ({ item, at: indexes[i] ?? rows.length }))
    .sort((a, b) => a.at - b.at);
  for (const { item, at } of order)
    rows.splice(at < 0 ? rows.length : at, 0, item);
  host.data = rows;
}

const labelOf = (field: string): string => `edit ${field}`;

/** Lazily wires event listeners and the keyboard shortcuts. */
function install(host: UndoHost): void {
  if (installed.has(host)) return;
  applyAddEventListenerForInstall(host);
  host.addEventListener('war-item-create', (event) => {
    const d = (event as CustomEvent).detail as { key: Key; item: Item };
    if (!d.item) return;
    const index = rowsOf(host).findIndex((row) => row[host.keyField] === d.key);
    recordHistory(host, {
      label: 'create item',
      undo: () => {
        forgetCreated(host, [d.key]);
        dataViewFeatures.forgetChange?.(host, d.key);
        void host.removeItems([d.key]);
      },
      redo: () => reinsert(host, [d.item], [index]),
    });
  });
  host.addEventListener('war-batch-save', () => {
    if (host.editing?.clearHistoryOnSave) clearHistory(host);
  });
  host.addEventListener('keydown', (event) => {
    if (!host.editing?.undoRedo || !(event.ctrlKey || event.metaKey)) return;
    const target = event.composedPath()[0] as HTMLElement | undefined;
    if (
      target &&
      (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) ||
        target.isContentEditable)
    )
      return;
    const k = event.key.toLowerCase();
    const isRedo = k === 'y' || (k === 'z' && event.shiftKey);
    if (k !== 'z' && k !== 'y') return;
    event.preventDefault();
    if (isRedo) redo(host);
    else undo(host);
  });
}

/** Applies add event listener for install for install. */
function applyAddEventListenerForInstall(host: UndoHost) {
  installed.add(host);
  host.addEventListener('war-edit-commit', (event) => {
    const d = (event as CustomEvent).detail as {
      key: Key;
      field: string;
      oldValue: unknown;
      newValue: unknown;
      changed: boolean;
    };
    if (!d.changed) return;
    const apply = (from: unknown, to: unknown): boolean => {
      const item = host.getItemByKey?.(d.key) as Item | undefined;
      if (!item || !Object.is(item[d.field], from)) return false;
      void host.updateItems({ ...item, [d.field]: to }, true);
      dataViewFeatures.trackChange?.(host, d.key, d.field, from, to);
      return true;
    };
    recordHistory(host, {
      label: labelOf(d.field),
      undo: () => apply(d.newValue, d.oldValue),
      redo: () => apply(d.oldValue, d.newValue),
    });
  });
  host.addEventListener('war-items-delete', (event) => {
    const d = (event as CustomEvent).detail as {
      keys: Key[];
      items: Item[];
      soft: boolean;
      indexes: number[];
    };
    const hard = d.soft ? [] : d.keys;
    const label = `delete ${d.keys.length} ${d.keys.length === 1 ? 'item' : 'items'}`;
    recordHistory(host, {
      label,
      undo: () => {
        if (d.soft) dataViewFeatures.restoreDeleted?.(host as never, d.keys);
        else reinsert(host, d.items, d.indexes);
      },
      redo: () => {
        if (d.soft) dataViewFeatures.deleteItems?.(host as never, d.keys);
        else void host.removeItems(hard);
      },
    });
  });
}

export function renderHistoryBar(
  host: UndoHost,
): TemplateResult | typeof nothing {
  if (!host.editing?.undoRedo) return nothing;
  install(host);
  const s = state(host);
  const { entries, cursor } = historyOf(host);
  return html`<div part="history-bar" role="toolbar" aria-label="History">
    <button
      type="button"
      part="history-undo"
      ?disabled=${!s.canUndo}
      aria-label=${s.canUndo ? `Undo: ${s.undoLabel}` : 'Undo'}
      @click=${() => undo(host)}
    >
      Undo
    </button>
    <button
      type="button"
      part="history-redo"
      ?disabled=${!s.canRedo}
      aria-label=${s.canRedo ? `Redo: ${s.redoLabel}` : 'Redo'}
      @click=${() => redo(host)}
    >
      Redo
    </button>
    ${
      host.editing.historyPanel
        ? html`<ol part="history-list">
            ${entries.map(
              (entry, i) =>
                html`<li ?data-undone=${i >= cursor}>${entry.label}</li>`,
            )}
          </ol>`
        : nothing
    }
  </div>`;
}

registerDataViewFeatures({
  undo: undo,
  redo: redo,
  canUndo: canUndo,
  canRedo: canRedo,
  clearHistory: clearHistory,
  recordHistory: recordHistory,
  renderHistoryBar: renderHistoryBar,
});
