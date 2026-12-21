import type { DataViewHost } from './data-view-host.js';
import type {
  WarDataViewItemHook,
  WarDataViewHookContext,
  WarDataViewItem,
  WarDataViewTemplateResult,
} from './types.js';
import { html, nothing } from 'lit';
import { display, toText } from './data-view-constants.js';
import type { WarDataView } from './war-data-view.js';
import { dataViewFeatures as F } from './features.js';
import { notifyGroups, handleRunHooks } from './data-view-virtual-groups-detail.js';
import { getPlaceCustom, highlighted } from './data-view-persisted-highlight.js';
import { restoreLayoutFocus } from './data-view-local-mutations.js';

/** Executes callHook for WarDataView. */
export function callHook(
  host: DataViewHost,
  hook: WarDataViewItemHook | undefined,
  context: WarDataViewHookContext,
): void {
  try {
    hook?.(context);
  } catch (error) {
    console.error('WarDataView hook threw', error);
  }
}
/** Executes defaultItem for WarDataView. */
export function getDefaultItem(
  host: DataViewHost,
  item: WarDataViewItem,
): WarDataViewTemplateResult {
  const title = host.getFieldValue(item, 'title');
  const subtitle = host.getFieldValue(item, 'subtitle');
  const description = host.getFieldValue(item, 'description');
  const image = host.getFieldValue(item, 'image');
  const badge = host.getFieldValue(item, 'badge');
  if (
    [title, subtitle, description, image, badge].every(
      (value) => value === undefined,
    )
  )
    return html`${Object.values(item).map(display).join(' · ')}`;
  return html`${image ? html`<img part="image" alt="" src=${display(image)} />` : nothing}
    <span part="title">${highlighted(host, item, 'title', title)}</span>
    <span part="subtitle">${highlighted(host, item, 'subtitle', subtitle)}</span>
    <span part="description"
      >${highlighted(host, item, 'description', description)}</span
    >
    ${badge !== undefined ? html`<span part="badge">${display(badge)}</span>` : nothing}`;
}
/** Executes rowLabel for WarDataView. */
export function rowLabel(
  host: DataViewHost,
  item: WarDataViewItem,
): string | undefined {
  if (!host.fieldMap?.title) return undefined;
  const title = host.getFieldValue(item, 'title');
  return title === undefined || title === null ? undefined : toText(title);
}
/** Executes recordFlip for WarDataView. */
export function setFlip(host: DataViewHost): void {
  if (!flipEnabled(host)) return;
  const bounds = host.getBoundingClientRect();
  const first = new Map<Element, DOMRect>();
  for (const row of host.renderRoot.querySelectorAll(
    '.items > [data-war-row]',
  )) {
    if (first.size >= host.transitionMaxItems) break;
    const rect = row.getBoundingClientRect();
    if (rect.bottom >= bounds.top && rect.top <= bounds.bottom + 4000)
      first.set(row, rect);
  }
  host.flipFirst = first;
}
/** Executes flipEnabled for WarDataView. */
export function flipEnabled(host: DataViewHost): boolean {
  return (
    host.transition !== 'none' &&
    host.transitionDuration > 0 &&
    !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}
/** Executes playFlip for WarDataView. */
export function playFlip(host: DataViewHost): void {
  const first = host.flipFirst;
  host.flipFirst = undefined;
  for (const run of host.flipRuns.splice(0)) run.cancel();
  if (!first?.size) return;
  const runs: Animation[] = [];
  for (const [row, before] of first) {
    if (!(row instanceof HTMLElement) || typeof row.animate !== 'function')
      continue;
    const after = row.getBoundingClientRect();
    const keyframes: Keyframe[] =
      host.transition === 'fade'
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            {
              transform: `translate(${before.left - after.left}px, ${before.top - after.top}px)`,
            },
            { transform: 'none' },
          ];
    runs.push(
      row.animate(keyframes, {
        duration: host.transitionDuration,
        easing: host.transitionEasing,
      }),
    );
  }
  if (!runs.length) return;
  host.flipRuns = runs;
  host.onTransitionStart?.();
  host.emit('transition-start', {});
  void Promise.allSettled(runs.map((run) => run.finished)).then(() => {
    if (host.flipRuns !== runs) return;
    host.flipRuns = [];
    host.onTransitionEnd?.();
    host.emit('transition-end', {});
  });
}
/** Executes updated for WarDataView. */
export function updated(host: DataViewHost): void {
  restoreLayoutFocus(host);
  if (host.flipFirst) playFlip(host);
  host.toggleAttribute(
    'data-custom-layout',
    (host.constructor as unknown as typeof WarDataView).customLayouts.has(
      host.layout,
    ),
  );
  if (
    (host.constructor as unknown as typeof WarDataView).customLayouts.has(
      host.layout,
    )
  )
    getPlaceCustom(host);
  if (host.stickyHeader || host.stickyFooter) host.warnShortContainer();
  const rendered = host.renderedKeys.splice(0);
  if (rendered.length) host.onRowsRendered?.(rendered);
  handleRunHooks(host, false);
  if (host.a11yRole) F.syncRoles?.(host);
  handleA11y(host);
  if (host.groupDataSource) F.syncLazyGroups?.(host);
  if (host.groupBy || host.groupsSeen) {
    notifyGroups(host);
    F.syncSearchGroups?.(host);
  }
  if (host.stickyGroupHeaders) F.watchPinnedGroup?.(host);
  observeMedia(host);
  if (host.virtual) for (const key of host.virtualKeys) host.measureItem(key);
}
/** Handles a11y for updated. */
function handleA11y(host: DataViewHost) {
  if (host.a11y) {
    F.syncNames?.(host);
    F.syncFocus?.(host);
    F.syncNav?.(host);
    F.syncAnnouncer?.(host);
    F.syncRing?.(host);
    F.syncRestore?.(host);
    F.syncAction?.(host);
    F.syncPosition?.(host as never);
    F.syncMotion?.(host);
    F.syncForced?.(host);
    F.syncTarget?.(host);
    F.syncHelp?.(host);
  }
  F.syncTheme?.(host);
  F.syncDensity?.(host);
  if (host.theme) F.syncTokens?.(host);
  F.syncStates?.(host);
  F.syncMotion2?.(host);
  F.syncParts?.(host);
  F.syncConditional?.(host);
  F.syncUnstyled?.(host);
  F.syncScope?.(host);
  if (host.stateOptions) {
    F.syncState?.(host);
    F.syncClipboard?.(host);
    F.syncDeepLink?.(host);
    F.syncBus?.(host);
    F.syncShareLink?.(host);
  }
  if (host.indexBar) F.syncIndex?.(host);
  if (host.hasAttribute('dir') || host.locale) F.syncDir?.(host);
  if (host.formatting?.relativeRefreshInterval !== undefined)
    F.syncRelative?.(host as never);
  if (host.selectionOptions) F.syncSelection?.(host);
  if (host.keyboardNavigation?.enabled) F.syncKeyboard?.(host);
  if (host.scrollRestoration?.enabled) F.syncScrollRestore?.(host);
  if (host.paging) {
    F.syncPagingState?.(host as never);
    F.syncPaging?.(host as never);
    F.syncLoadMore?.(host as never);
    F.syncCursor?.(host as never);
    F.syncBidi?.(host as never);
  }
}

/** Executes observeMedia for WarDataView. */
export function observeMedia(host: DataViewHost): void {
  if (!host.mediaLazy || typeof IntersectionObserver === 'undefined') return;
  if (host.mediaObserverMargin !== host.mediaRootMargin) {
    host.mediaObserver?.disconnect();
    host.mediaObserver = undefined;
  }
  host.mediaObserver ??= new IntersectionObserver(
    (entries) => {
      let changed = false;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const image = entry.target as HTMLImageElement;
        host.mediaObserver?.unobserve(image);
        const src = image.dataset.src ?? '';
        host.mediaLoaded.add(src);
        for (const [key, item] of host.keyed)
          if (display(item[host.mediaField ?? '']) === src)
            host.rowCache.delete(key);
        changed = true;
      }
      if (changed) host.requestUpdate();
    },
    { rootMargin: host.mediaRootMargin },
  );
  host.mediaObserverMargin = host.mediaRootMargin;
  for (const image of host.renderRoot.querySelectorAll<HTMLImageElement>(
    '.media img[data-src]:not([src])',
  ))
    host.mediaObserver.observe(image);
}
