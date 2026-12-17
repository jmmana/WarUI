import type { WarScrollAreaEdge, WarScrollAreaCommand, WarScrollAreaScrollState, WarScrollAreaEdgeDetail } from './scroll-area-types.js';
import type { ScrollAreaHost } from './scroll-area-host.js';
import type { WarScrollArea } from './war-scroll-area.js';

/** Executes setPinned for WarScrollArea. */
export function setPinned(host: ScrollAreaHost, pinned: boolean): void {
  if (pinned === host.pinnedState) return;
  host.pinnedState = pinned;
  host.emit('pin-change', { pinned });
}

/** Executes setActivity for WarScrollArea. */
export function setActivity(host: ScrollAreaHost): void {
  const next = host.dragging
    ? 'dragging'
    : host.scrolling
      ? 'scrolling'
      : host.hovering
        ? 'hover'
        : 'idle';
  host.toggleAttribute('data-scrolling', host.scrolling);
  host.toggleAttribute('data-hover', host.hovering);
  if (next === host.activity) return;
  host.activity = next;
  host.dataset['state'] = next;
  host.emit('state-change', { state: next });
}

/** Handles onScroll callback for WarScrollArea. */
export function onScroll(host: ScrollAreaHost) {
  host.scrolling = true;
  host.setActivity();
  const state = host.getScrollState();
  host.setPinned(state.atBottom);
  host.recalculate();
  const now = Date.now();
  if (now - host.emittedAt >= host.throttle) {
    host.emittedAt = now;
    host.emit<WarScrollAreaScrollState>('scroll', state);
  }
  host.checkEdges(state);
  if (host.virtualSize)
    host.emit('viewport-change', {
      top: state.top,
      height: host.getMetrics().clientHeight,
    });
  if (host.tip) host.tip = host.tipText(state);
  clearTimeout(host.endTimer);
  host.endTimer = setTimeout(
    () => host.onScrollEnd(),
    Math.max(host.autoHideDelay, 0),
  );
}

/** Executes onScrollEnd for WarScrollArea. */
export function onScrollEnd(host: ScrollAreaHost): void {
  host.scrolling = false;
  host.setActivity();
  const state = host.getScrollState();
  host.recalculate();
  host.emit<WarScrollAreaScrollState>('scroll-end', state);
  if (host.persistKey)
    host.storage?.setItem(
      `war-scroll-area:${host.persistKey}`,
      JSON.stringify({ top: state.top, left: state.left }),
    );
  if (host.snap !== 'none') {
    const horizontal = host.orientation === 'horizontal';
    const box = host.viewport!.getBoundingClientRect();
    const distances = host.items().map((item) => {
      const rect = item.getBoundingClientRect();
      return Math.abs(horizontal ? rect.left - box.left : rect.top - box.top);
    });
    const index = distances.indexOf(Math.min(...distances));
    if (index !== host.snapped) {
      host.snapped = index;
      host.emit('snap-change', { index });
    }
  }
  if (host.announceBoundaries && !state.atTop && !state.atBottom) {
    const items = host.itemSelector ? host.items() : [];
    host.announce(
      items.length
        ? host.text.position
            .replace(
              '{item}',
              host.formatNumber(
                Math.round(state.progressY * (items.length - 1)) + 1,
              ),
            )
            .replace('{count}', host.formatNumber(items.length))
        : host.text.progress.replace(
            '{percent}',
            host.formatNumber(state.progressY, { style: 'percent' }),
          ),
    );
  }
}

/** Executes checkEdges for WarScrollArea. */
export function checkEdges(host: ScrollAreaHost, state: WarScrollAreaScrollState): void {
  const near = host.reachEndThreshold;
  const edges = {
    top: state.top <= 1,
    bottom: state.maxTop > 0 && state.top >= state.maxTop - near,
    start: state.left <= 1,
    end: state.maxLeft > 0 && state.left >= state.maxLeft - near,
  };
  const horizontal = host.orientation === 'horizontal';
  for (const edge of horizontal
    ? (['start', 'end'] as const)
    : (['top', 'bottom'] as const)) {
    if (edges[edge] && !host.lastEdges[edge]) {
      const end = edge === 'bottom' || edge === 'end';
      host.emit<WarScrollAreaEdgeDetail>(end ? 'reach-end' : 'reach-start', {
        edge,
      });
      if (host.announceBoundaries) host.announce(host.text[edge]);
    }
  }
  host.lastEdges = edges;
  const size = horizontal
    ? host.getMetrics().scrollWidth
    : host.getMetrics().scrollHeight;
  const remaining = horizontal
    ? state.maxLeft - state.left
    : state.maxTop - state.top;
  if (
    host.loadThreshold > 0 &&
    !host.loading &&
    !host.exhausted &&
    remaining <= host.loadThreshold &&
    size !== host.loadedAt
  ) {
    host.loadedAt = size;
    host.emit<WarScrollAreaEdgeDetail>('load-more', {
      edge: horizontal ? 'end' : 'bottom',
    });
  }
}

/** Executes showEdge for WarScrollArea. */
export function showEdge(host: ScrollAreaHost, edge: WarScrollAreaEdge): void {
  host.emit('overscroll-change', { edge, active: true });
  if (host.edgeFeedback !== 'none') {
    host.emit<WarScrollAreaEdgeDetail>('edge-feedback', { edge });
    if (host.edgeFeedback === 'glow') host.glow = edge;
    else if (!host.reducedMotion) host.shift(edge === 'top' ? 16 : -16);
  }
  clearTimeout(host.glowTimer);
  host.glowTimer = setTimeout(() => {
    host.glow = '';
    if (!host.refreshing) host.shift(0);
    host.emit('overscroll-change', { edge, active: false });
  }, 300);
}

/** Executes shift for WarScrollArea. */
export function shift(host: ScrollAreaHost, pixels: number): void {
  const content =
    host.renderRoot.querySelector<HTMLElement>('[part~="content"]');
  content?.style.setProperty('transition', pixels ? '' : 'transform 200ms');
  content?.style.setProperty(
    'transform',
    pixels ? `translateY(${pixels}px)` : 'none',
  );
}

/** Executes run for WarScrollArea. */
export function run(host: ScrollAreaHost, command: WarScrollAreaCommand): void {
  const metrics = host.getMetrics();
  const horizontal = host.orientation === 'horizontal';
  const page =
    (horizontal ? metrics.clientWidth : metrics.clientHeight) *
    host.pageStepRatio;
  const along = (value: number) =>
    host.scrollBy(horizontal ? { left: value } : { top: value });
  if (command === 'up') host.scrollBy({ top: -host.keyStep });
  else if (command === 'down') host.scrollBy({ top: host.keyStep });
  else if (command === 'start') host.scrollBy({ left: -host.keyStep });
  else if (command === 'end') host.scrollBy({ left: host.keyStep });
  else if (command === 'page-up') along(-page);
  else if (command === 'page-down') along(page);
  else if (command === 'top') host.scrollToStart();
  else host.scrollToEnd();
}

/** Executes followHash for WarScrollArea. */
export function followHash(host: ScrollAreaHost, hash: string): boolean {
  if (!host.hashScroll || hash.length < 2) return false;
  const id = decodeURIComponent(hash.slice(1));
  const node = [...host.querySelectorAll('[id]')].find((n) => n.id === id);
  return node
    ? host.scrollToElement(node, { offset: host.anchorOffset })
    : false;
}

/** Executes tipText for WarScrollArea. */
export function tipText(host: ScrollAreaHost, state: WarScrollAreaScrollState): string {
  return (
    host.formatTooltip?.(state.progressY, state) ??
    host.formatNumber(state.progressY, { style: 'percent' })
  );
}
