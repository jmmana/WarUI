/** Fallback: the show-all button, the search box, find-in-page rows and the drawn scroll track. */
import { html, nothing } from 'lit';
import type { WarVirtualScrollerTemplateResult } from '../virtual-scroller-api-types.js';
import type { WarVirtualScroller } from '../war-virtual-scroller.js';

/** The internals of the list that the fallbacks read and write. */
interface FallbackHost {
  showAll: boolean;
  fallbackStrategy: string | null;
  renderAllThreshold: number;
  customScrollbar: boolean;
  fetchRange: unknown;
  focusInside: boolean;
  focusKey: unknown;
  activeIndex: number;
  found: number;
  language: string;
  uid: string;
  viewportSize: number;
  updateComplete: Promise<unknown>;
  readonly totalItems: number;
  getItemText: ((item: unknown, index: number) => string) | null;
  itemAt(index: number): unknown;
  keyOf(index: number): unknown;
  defaultText(index: number): string;
  collated(collator: Intl.Collator, text: string, query: string): boolean;
  focusItem(key: unknown): Promise<void>;
  scrollToIndex(index: number, align: 'center'): Promise<unknown>;
  getTotalSize(): number;
  setScroll(offset: number): void;
  voice(message: string, assertive: boolean, wait: number): void;
  allShown(): boolean;
  send(name: string, detail: unknown): boolean;
  requestUpdate(): void;
  t(key: string, values?: Record<string, string | number>): string;
}

const getFallbackHost = (host: WarVirtualScroller): FallbackHost =>
  host as unknown as FallbackHost;

/** Mounts every row, or goes back to the window. */
function handleShowAll(t: FallbackHost): void {
  t.showAll = !t.showAll;
  t.send('fallbackchange', {
    strategy: t.fallbackStrategy,
    showAll: t.showAll,
  });
  void t.updateComplete.then(() => {
    if (t.focusInside && t.focusKey !== undefined) void t.focusItem(t.focusKey);
  });
}

/** Counts the rows that match the search box and goes to the first. */
function handleSearchInput(t: FallbackHost, event: Event): void {
  const query = (event.target as HTMLInputElement).value.trim();
  const collator = new Intl.Collator(t.language, { sensitivity: 'base' });
  let first = -1;
  t.found = 0;
  if (query)
    for (let i = 0; i < t.totalItems; i++) {
      const text = t.getItemText?.(t.itemAt(i), i) ?? t.defaultText(i);
      if (t.collated(collator, text, query)) {
        t.found++;
        if (first < 0) first = i;
      }
    }
  if (first >= 0) {
    t.activeIndex = first;
    void t.scrollToIndex(first, 'center');
  }
  t.voice(t.t('searchResult', { count: t.found }), false, 0);
  t.requestUpdate();
}

/** The show-all button and the search box. */
export function renderFallback(
  host: WarVirtualScroller,
): WarVirtualScrollerTemplateResult | typeof nothing {
  const t = getFallbackHost(host);
  const strategy = t.fallbackStrategy;
  if (!strategy || t.fetchRange) return nothing;
  const big = t.totalItems > t.renderAllThreshold;
  return html`<div class="fallback" part="fallback">
    ${
      strategy === 'render-all'
        ? html`<button
              type="button"
              class="fallbacktoggle"
              aria-pressed=${String(t.allShown())}
              aria-describedby=${big ? `${t.uid}-big` : nothing}
              ?disabled=${big}
              @click=${() => handleShowAll(t)}
            >
              ${t.t('showAll')}
            </button>
            ${
              big
                ? html`<span id="${t.uid}-big">${t.t('showAllTooLarge')}</span>`
                : nothing
            }`
        : nothing
    }
    ${
      strategy === 'search-box' || big
        ? html`<input
              type="search"
              class="fallbacksearch"
              aria-label=${t.t('search')}
              @input=${(e: Event) => handleSearchInput(t, e)}
            /><span class="fallbackcount" role="status"
              >${t.found ? t.t('searchResult', { count: t.found }) : ''}</span
            >`
        : nothing
    }
  </div>`;
}

/** Brings a row that find-in-page matched into view. */
function handleFound(t: FallbackHost, index: number): void {
  t.activeIndex = index;
  t.send('fallbackchange', { strategy: 'hidden-until-found', index });
  void t.scrollToIndex(index, 'center').then(() => t.focusItem(t.keyOf(index)));
}

/** Hidden rows that find-in-page can match. */
export function renderFound(
  host: WarVirtualScroller,
  indices: number[],
): WarVirtualScrollerTemplateResult | typeof nothing {
  const t = getFallbackHost(host);
  const total = t.totalItems;
  if (
    t.fallbackStrategy !== 'hidden-until-found' ||
    t.fetchRange ||
    total > t.renderAllThreshold
  )
    return nothing;
  const mounted = new Set(indices);
  const out: WarVirtualScrollerTemplateResult[] = [];
  for (let i = 0; i < total; i++)
    if (!mounted.has(i))
      out.push(
        html`<div
          class="found"
          hidden="until-found"
          data-found=${i}
          @beforematch=${() => handleFound(t, i)}
        >
          ${t.getItemText?.(t.itemAt(i), i) ?? t.defaultText(i)}
        </div>`,
      );
  return html`${out}`;
}

/** The drawn scroll track and its thumb. */
export function renderTrack(
  host: WarVirtualScroller,
): WarVirtualScrollerTemplateResult | typeof nothing {
  const t = getFallbackHost(host);
  if (!t.customScrollbar) return nothing;
  return html`<div
    class="track"
    part="scrollbar track"
    aria-hidden="true"
    @pointerdown=${(e: PointerEvent) => handleTrackPress(t, e)}
  >
    <div class="thumb" part="thumb"></div>
  </div>`;
}

/** Scrolls to where the track is pressed and follows the pointer. */
function handleTrackPress(t: FallbackHost, event: PointerEvent): void {
  const track = event.currentTarget as HTMLElement;
  const box = track.getBoundingClientRect();
  const move = (e: MouseEvent) => {
    const ratio = Math.max(
      0,
      Math.min(1, (e.clientY - box.top) / Math.max(1, box.height)),
    );
    t.setScroll(ratio * Math.max(0, t.getTotalSize() - t.viewportSize));
  };
  move(event);
  const stop = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop);
}
