/** Rail: the index rail of group labels, its drag and its bubble (`indexRail`). */
import { html, nothing } from 'lit';
import type { WarVirtualScroller } from '../war-virtual-scroller.js';
import type {
  WarVirtualScrollerRow,
  WarVirtualScrollerGroup,
} from '../virtual-scroller-groups.js';
import type { WarVirtualScrollerTemplateResult } from '../virtual-scroller-api-types.js';

type Entry = { label: string; key: unknown; empty: boolean };

/** The internals of the list that the rail reads and writes. */
interface RailHost {
  railDrag: boolean;
  railTimer: ReturnType<typeof setTimeout> | undefined;
  railLabel: string;
  rows: WarVirtualScrollerRow[] | null;
  groupList: WarVirtualScrollerGroup[];
  railMapping: string;
  railAutoHide: number;
  railBubble: boolean;
  indexRail: boolean;
  indexLabels: string[] | null;
  emptyIndexBehavior: string;
  activePath: unknown[];
  messages: Record<string, string> | null;
  viewportSize: number;
  scrollOffset: number;
  syncRows(): void;
  requestUpdate(): void;
  getTotalSize(): number;
  findIndexAtOffset(offset: number): number;
  scrollToIndex(index: number, options: { align: 'start' }): Promise<unknown>;
  scrollToOffset(offset: number): Promise<unknown>;
  scrollToGroup(key: unknown): Promise<unknown>;
  send(name: string, detail: unknown): boolean;
}

const getRailHost = (host: WarVirtualScroller): RailHost =>
  host as unknown as RailHost;

/** Scrolls so that the group `fraction` through the rail shows. */
export function handleRailDrag(
  host: WarVirtualScroller,
  fraction: number,
): void {
  const t = getRailHost(host);
  t.syncRows();
  const f = Math.max(0, Math.min(1, fraction));
  t.railDrag = true;
  clearTimeout(t.railTimer);
  if (t.railMapping === 'group' && t.groupList.length) {
    const tops = t.groupList.filter((g) => g.path.length === 1);
    const g = tops[Math.min(tops.length - 1, Math.floor(f * tops.length))]!;
    t.railLabel = String(g.key);
    void t.scrollToIndex(g.start, { align: 'start' });
  } else {
    void t.scrollToOffset(f * Math.max(0, t.getTotalSize() - t.viewportSize));
    const row = t.rows?.[t.findIndexAtOffset(t.scrollOffset)];
    t.railLabel = `${(row?.path[0] as string | number | undefined) ?? ''}`;
  }
  t.requestUpdate();
}

/** Ends a rail drag; the bubble hides after its delay. */
export function handleRailDragEnd(host: WarVirtualScroller): void {
  const t = getRailHost(host);
  t.railDrag = false;
  clearTimeout(t.railTimer);
  t.railTimer = setTimeout(
    () => {
      t.railLabel = '';
      t.requestUpdate();
    },
    Math.max(0, t.railAutoHide),
  );
}

/** The labels of the rail, marking those without a group. */
function getIndexLabels(t: RailHost): Entry[] {
  const have = new Map(
    t.groupList
      .filter((g) => g.path.length === 1)
      .map((g) => [String(g.key), g]),
  );
  const labels = t.indexLabels ?? [...have.keys()];
  return labels.map((label) => ({
    label,
    key: have.get(label)?.key ?? label,
    empty: !have.has(label),
  }));
}

/** Goes to the group of a clicked label. */
function handleRailClick(t: RailHost, entry: Entry): void {
  let target = entry;
  if (entry.empty && t.emptyIndexBehavior === 'snap-to-next') {
    const list = getIndexLabels(t);
    const from = list.findIndex((e) => e.label === entry.label);
    target = list.slice(from).find((e) => !e.empty) ?? entry;
  }
  if (target.empty) return;
  t.send('indexselect', { label: target.label });
  void t.scrollToGroup(target.key);
}

/** Turns a pointer position on the rail into a drag. */
function handleRailPointer(
  host: WarVirtualScroller,
  event: PointerEvent,
): void {
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
  if (!box.height) return;
  if (event.type === 'pointermove' || event.target === event.currentTarget)
    handleRailDrag(host, (event.clientY - box.top) / box.height);
}

/** The rail and its bubble. */
export function renderRail(
  host: WarVirtualScroller,
): WarVirtualScrollerTemplateResult | typeof nothing {
  const t = getRailHost(host);
  if (!t.indexRail || !t.groupList.length) return nothing;
  const active = `${(t.activePath[0] as string | number | undefined) ?? ''}`;
  return html`<div
      class="rail"
      part="rail"
      role="navigation"
      aria-label=${t.messages?.index ?? 'Index'}
      @pointerdown=${(e: PointerEvent) => handleRailPointer(host, e)}
      @pointermove=${(e: PointerEvent) => t.railDrag && handleRailPointer(host, e)}
      @pointerup=${() => handleRailDragEnd(host)}
    >
      ${getIndexLabels(t)
        .filter((e) => !(e.empty && t.emptyIndexBehavior === 'hide'))
        .map(
          (e) =>
            html`<button
              type="button"
              data-label=${e.label}
              ?data-empty=${e.empty}
              ?data-active=${e.label === active}
              @click=${() => handleRailClick(t, e)}
            >
              ${e.label}
            </button>`,
        )}
    </div>
    ${
      t.railBubble && t.railLabel
        ? html`<div class="bubble" part="bubble" role="status">
            ${t.railLabel}
          </div>`
        : nothing
    }`;
}
