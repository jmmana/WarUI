import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { msg } from './paging-state.js';
import type { WarDataViewItem } from './types.js';

type Key = string | number;

export interface WarDataViewDetailContext {
  item: WarDataViewItem;
  key: Key;
  close(): void;
}
export interface WarDataViewDetailOptions {
  template?: (context: WarDataViewDetailContext) => TemplateResult;
  /** 'single' keeps at most one panel open. Default 'multiple'. */
  mode?: 'single' | 'multiple';
  /** Controlled list of open keys. */
  expanded?: Key[];
  isAvailable?: (item: WarDataViewItem) => boolean;
  /** Renders panels before their first opening (hidden). */
  preload?: boolean;
}
export interface WarDataViewDetailToggle {
  key: Key;
  open: boolean;
  source: 'user' | 'api';
}

interface DetailHost extends HTMLElement {
  detail?: WarDataViewDetailOptions;
  getItemByKey(key: Key): WarDataViewItem | undefined;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

const open = new WeakMap<object, Set<Key>>();
const everOpened = new WeakMap<object, Set<Key>>();
const setOf = (map: WeakMap<object, Set<Key>>, host: object): Set<Key> => {
  let set = map.get(host);
  if (!set) map.set(host, (set = new Set()));
  return set;
};

export const isDetailOpen = (host: DetailHost, key: Key): boolean =>
  host.detail?.expanded
    ? host.detail.expanded.includes(key)
    : setOf(open, host).has(key);

const available = (host: DetailHost, key: Key): boolean => {
  const item = host.getItemByKey(key);
  return !!item && (host.detail?.isAvailable?.(item) ?? true);
};

export function setDetailOpen(
  host: DetailHost,
  key: Key,
  value: boolean,
  source: 'user' | 'api',
): void {
  if (!host.detail || !available(host, key)) return;
  if (isDetailOpen(host, key) === value) return;
  if (!host.detail.expanded) {
    const set = setOf(open, host);
    if (value) {
      if (host.detail.mode === 'single') {
        for (const other of [...set]) {
          set.delete(other);
          host.emit('detail-toggle', { key: other, open: false, source });
        }
      }
      set.add(key);
      setOf(everOpened, host).add(key);
    } else set.delete(key);
  }
  host.emit('detail-toggle', { key, open: value, source });
  host.requestUpdate();
}

/** Returns focus from a panel to the button that opened it. */
function focusToggle(event: Event, key: Key): void {
  const root = (event.currentTarget as Element).getRootNode() as ParentNode;
  root.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(`detail-${String(key)}`)}"]`)?.focus();
}

/** Panel row after an item; content renders only after the first opening. */
export function renderDetail(
  host: DetailHost,
  key: Key,
  item: WarDataViewItem,
): TemplateResult | typeof nothing {
  const config = host.detail;
  if (!config?.template || !available(host, key)) return nothing;
  const isOpen = isDetailOpen(host, key);
  if (isOpen) setOf(everOpened, host).add(key);
  const render = isOpen || (config.preload && !!config.template) || false;
  if (!render && !setOf(everOpened, host).has(key)) return nothing;
  return html`<div
    role="row"
    part="detail"
    data-detail-for=${String(key)}
    ?hidden=${!isOpen}
    @keydown=${(event: KeyboardEvent) => {
      // Keys typed in the panel are not the list's to act on.
      event.stopPropagation();
      if (event.key === 'Escape') focusToggle(event, key);
    }}
  >
    <div role="gridcell" id=${`detail-${String(key)}`}>
      ${config.template({
        item,
        key,
        close: () => setDetailOpen(host, key, false, 'user'),
      })}
    </div>
  </div>`;
}

/** Row prefix: the tree toggle plus the detail toggle. */
export function renderRowPrefix(
  host: DetailHost,
  key: Key,
  item: WarDataViewItem,
): TemplateResult | typeof nothing {
  const tree = dataViewFeatures.renderTreeToggle?.(host, key) ?? nothing;
  const config = host.detail;
  if (!config?.template || !available(host, key)) return html`${tree}`;
  const isOpen = isDetailOpen(host, key);
  void item;
  return html`${tree}<button
      type="button"
      part="detail-toggle"
      aria-expanded=${String(isOpen)}
      aria-controls=${`detail-${String(key)}`}
      aria-label=${isOpen
        ? msg(host, 'group.hideDetails', 'Hide details')
        : msg(host, 'group.showDetails', 'Show details')}
      @click=${(event: Event) => {
        event.stopPropagation();
        setDetailOpen(host, key, !isOpen, 'user');
      }}
    >
      ${isOpen ? '−' : '+'}
    </button>`;
}

registerDataViewFeatures({
  renderDetail,
  renderRowPrefix,
  setDetailOpen,
  isDetailOpen,
});
