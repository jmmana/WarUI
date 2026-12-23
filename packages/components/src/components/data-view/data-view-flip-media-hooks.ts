import type { DataViewHost } from './data-view-host.js';
import type {
  WarDataViewItem,
  WarDataViewTemplateResult,
} from './types.js';
import { html, nothing } from 'lit';
import { display, toText } from './data-view-constants.js';
import type { WarDataView } from './war-data-view.js';
import type { WarDataViewItemHook, WarDataViewHookContext } from './types.js';
import { dataViewFeatures as F } from './features.js';
import { notifyGroups } from './data-view-virtual-groups-detail.js';
import { highlighted, placeCustom } from './data-view-persisted-highlight.js';
import { restoreLayoutFocus } from './data-view-local-mutations.js';
import type * as HooksModule from './features/hooks.js';
import type * as MediaModule from './features/media.js';
import type * as Transition from './features/transition.js';
import { getSelectionOptions } from './selection-options.js';

type Hooks = typeof HooksModule;
type Media = typeof MediaModule;

/** Runs one item hook; an error it throws is logged, not propagated. */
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
/** Executes updated for WarDataView. */
export function updated(host: DataViewHost): void {
  restoreLayoutFocus(host);
  if (host.flipFirst) host.feature<typeof Transition>('transition')?.applyFlip(host);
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
    placeCustom(host);
  if (host.stickyHeader || host.stickyFooter) host.warnShortContainer();
  const rendered = host.renderedKeys.splice(0);
  if (rendered.length) host.onRowsRendered?.(rendered);
  host.feature<Hooks>('hooks')?.handleRunHooks(host, false);
  if (host.a11yRole) F.syncRoles?.(host);
  handleA11y(host);
  if (host.groupDataSource) F.syncLazyGroups?.(host);
  if (host.groupBy || host.groupsSeen) {
    notifyGroups(host);
    F.syncSearchGroups?.(host);
  }
  if (host.stickyGroupHeaders) F.watchPinnedGroup?.(host);
  host.feature<Media>('media')?.setMediaObserver(host);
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
  if (getSelectionOptions(host)) F.syncSelection?.(host);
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

// The old names stay importable from this path (deep imports of `./components/*`).
export { setMediaObserver as observeMedia } from './features/media.js';
