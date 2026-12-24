import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewEditing } from './edit.js';
import { isSameValue } from './editequal.js';

type Key = string | number;
type Item = Record<string, unknown>;

export interface WarDataViewChange {
  key: Key;
  fields: Record<string, { original: unknown; current: unknown }>;
}

declare module './edit.js' {
  interface WarDataViewEditing {
    /** Ask the browser to confirm leaving while changes exist. */
    beforeUnloadGuard?: boolean;
    /** Equal dates, arrays and plain objects are not a change. Default false: `Object.is`. */
    compareByValue?: boolean;
    /** false stops tracking changes. Default true. */
    trackChanges?: boolean;
    /** How a changed row is marked. Default 'marker'. */
    dirtyIndicator?: 'marker' | 'highlight' | 'none';
  }
}

interface DirtyHost extends HTMLElement {
  editing?: WarDataViewEditing;
  getItemByKey?(key: Key): unknown;
  requestUpdate(): void;
}

/** Original values captured on the first edit of each field. */
const baselines = new WeakMap<object, Map<Key, Map<string, unknown>>>();
const counts = new WeakMap<object, number>();
const guards = new WeakMap<object, (event: BeforeUnloadEvent) => void>();

const baselineOf = (host: object): Map<Key, Map<string, unknown>> => {
  let map = baselines.get(host);
  if (!map) baselines.set(host, (map = new Map<Key, Map<string, unknown>>()));
  return map;
};

/** Records that a field changed; dirtiness is compared to the snapshot. */
function setTrackedChange(
  host: DirtyHost,
  key: Key,
  field: string,
  oldValue: unknown,
  newValue: unknown,
): void {
  if (host.editing?.trackChanges === false) return;
  const map = baselineOf(host);
  const fields = map.get(key) ?? new Map<string, unknown>();
  if (!fields.has(field)) fields.set(field, oldValue);
  map.set(key, fields);
  if (isSameValue(host.editing, fields.get(field), newValue)) fields.delete(field);
  if (!fields.size) map.delete(key);
  refresh(host);
}

export function getChanges(host: DirtyHost): WarDataViewChange[] {
  const out: WarDataViewChange[] = [];
  for (const [key, fields] of baselineOf(host)) {
    const item = host.getItemByKey?.(key) as Item | undefined;
    if (!item) continue;
    out.push({
      key,
      fields: Object.fromEntries(
        [...fields].map(([field, original]) => [
          field,
          { original, current: item[field] },
        ]),
      ),
    });
  }
  return out;
}

export function isDirty(host: DirtyHost, key?: Key): boolean {
  return key === undefined
    ? getChanges(host).length > 0
    : getChanges(host).some((change) => change.key === key);
}

/** Forgets the snapshot, e.g. after the changes were saved. */
export function acceptChanges(host: DirtyHost): void {
  baselineOf(host).clear();
  refresh(host);
}

/** Drops the snapshot of one item, e.g. a discarded draft. */
export function forgetChange(host: DirtyHost, key: Key): void {
  baselineOf(host).delete(key);
  refresh(host);
}

function refresh(host: DirtyHost): void {
  const count = getChanges(host).length;
  const previous = counts.get(host) ?? 0;
  counts.set(host, count);
  if (count !== previous) {
    host.dispatchEvent(
      new CustomEvent('war-dirty-change', {
        detail: { dirty: count > 0, count },
        bubbles: true,
        composed: true,
      }),
    );
    host.requestUpdate();
  }
  const guard = guards.get(host);
  if (count > 0 && host.editing?.beforeUnloadGuard && !guard) {
    const handler = (event: BeforeUnloadEvent): void => {
      event.preventDefault();
      event.returnValue = '';
    };
    guards.set(host, handler);
    window.addEventListener('beforeunload', handler);
  } else if (guard && (count === 0 || !host.editing?.beforeUnloadGuard)) {
    window.removeEventListener('beforeunload', guard);
    guards.delete(host);
  }
}

const renderDirtyMarker = (isHighlight: boolean): TemplateResult =>
  isHighlight
    ? html`<span part="dirty-marker dirty-highlight" data-dirty="highlight"
        >modified<style>
          [data-war-row]:has([data-dirty='highlight']) {
            background: var(--war-color-warning-subtle, var(--war-color-warning-container));
          }
        </style></span
      >`
    : html`<span part="dirty-marker" data-dirty>modified</span>`;

/** Puts one item's changed fields back to their original values. */
function handleItemReset(host: DirtyHost, key: Key): boolean {
  const fields = baselineOf(host).get(key);
  const item = host.getItemByKey?.(key) as Item | undefined;
  if (!fields || !item) return false;
  void (host as unknown as { updateItems(next: Item, replace: boolean): unknown }).updateItems(
    { ...item, ...Object.fromEntries(fields) },
    true,
  );
  forgetChange(host, key);
  return true;
}

/** The marks a row carries: changed, deleted, saving or uploading. */
export function renderDirty(
  host: DirtyHost,
  key: Key,
): TemplateResult | typeof nothing {
  return html`${
    baselines.get(host)?.has(key) && host.editing?.dirtyIndicator !== 'none'
      ? renderDirtyMarker(host.editing?.dirtyIndicator === 'highlight')
      : nothing
  }${dataViewFeatures.renderDeleteMark?.(host as never, key)}${dataViewFeatures.renderRemoteMark?.(host as never, key)}${dataViewFeatures.renderUploadMark?.(host as never, key)}`;
}

registerDataViewFeatures({
  trackChange: setTrackedChange,
  getChanges: getChanges,
  isDirty: isDirty,
  acceptChanges: acceptChanges,
  forgetChange: forgetChange,
  resetItem: handleItemReset,
  renderDirty: renderDirty,
});

export { setTrackedChange as trackChange };

export { handleItemReset as resetItem };
