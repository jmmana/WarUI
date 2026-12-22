import {
  clamp,
  enumOr,
  WAR_TONES,
  WAR_SIZES,
  WAR_APPEARANCES,
  WAR_SHAPES,
} from '../../base/variants.js';
import { text } from './empty-state-constants.js';
import type { EmptyStateHost } from './empty-state-host.js';

/** Fades the title and description when they change and motion is allowed. @exception default-path */
function applyFeedAnimation(
  host: EmptyStateHost,
  changed: Map<PropertyKey, unknown>,
): void {
  if (!host.animateContent || host.paused || host.motion === 'reduce') {
    host.clearFeedAnimations();
  } else if (
    host.isConnected &&
    host.ownerDocument.visibilityState !== 'hidden' &&
    (host.motion === 'full' ||
      !host.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches)
  ) {
    for (const field of ['title', 'description']) {
      if (
        !host.hasUpdated ||
        !changed.has(field) ||
        changed.get(field) === undefined
      )
        continue;
      const element = host.renderRoot.querySelector(`[part="${field}"]`);
      if (!element?.animate) continue;
      host.feedAnimations.get(element)?.cancel();
      const animation = element.animate(
        [{ opacity: 0.65 }, { opacity: 1 }],
        120,
      );
      host.feedAnimations.set(element, animation);
      void animation.finished.then(
        () => {
          if (host.feedAnimations.get(element) === animation)
            host.feedAnimations.delete(element);
        },
        () => {},
      );
    }
  }
}

/** Resets enumerated layout and appearance properties that hold unsupported values. @exception default-path */
function applyLayoutEnums(host: EmptyStateHost): void {
  host.writingMode = enumOr(
    host.writingMode,
    ['horizontal-tb', 'vertical-rl', 'vertical-lr'] as const,
    undefined,
  );
  host.theme = enumOr(
    host.theme,
    ['light', 'dark', 'auto', 'high-contrast'] as const,
    undefined,
  );
  host.density = enumOr(
    host.density,
    ['compact', 'comfortable', 'spacious'] as const,
    undefined,
  );
  host.palette = enumOr(
    host.palette,
    ['sequential', 'diverging', 'categorical'] as const,
    undefined,
  );
  host.fontScale = enumOr(
    host.fontScale,
    ['small', 'normal', 'large'] as const,
    undefined,
  );
  host.variant = enumOr(host.variant, ['page', 'inline'] as const, undefined);
  host.printMode = enumOr(
    host.printMode,
    ['full', 'message', 'hide'] as const,
    undefined,
  );
  host.layout = enumOr(
    host.layout,
    ['horizontal', 'vertical'] as const,
    undefined,
  );
  host.align = enumOr(
    host.align,
    ['start', 'center', 'end'] as const,
    undefined,
  );
}

/** Retries the offline action once the connection comes back. @exception default-path */
function handleBackOnline(
  host: EmptyStateHost,
  changed: Map<PropertyKey, unknown>,
): void {
  if (
    host.hasUpdated &&
    host.isConnected &&
    host.type === 'offline' &&
    !host.hidden &&
    !host.loading &&
    host.ownerDocument.visibilityState !== 'hidden' &&
    host.resolvedOnline &&
    (changed.has('online') || changed.has('connectionOnline'))
  ) {
    const wasOnline = changed.has('online')
      ? changed.get('online')
      : host.online;
    const browserWasOnline = changed.has('connectionOnline')
      ? changed.get('connectionOnline')
      : host.connectionOnline;
    if ((wasOnline ?? browserWasOnline) === false)
      host.action('retry', 'connection');
  }
}

/** Preloads the tutorial module and resets the media state when the media changes. @exception default-path */
function syncMedia(
  host: EmptyStateHost,
  changed: Map<PropertyKey, unknown>,
): void {
  if (
    (changed.has('media') || changed.has('lazy')) &&
    !host.lazy &&
    host.safeUrl(host.media?.href)
  ) {
    void import('./tutorial.js').catch(() => {});
  }
  if (changed.has('media')) {
    host.tutorialGeneration++;
    host.mediaOpen = false;
    host.tutorialStatus = 'closed';
  }
}

/** Applies the sticky offset custom property. @exception default-path */
function syncStickyOffset(
  host: EmptyStateHost,
  changed: Map<PropertyKey, unknown>,
): void {
  if (changed.has('stickyOffset')) {
    if (host.stickyOffset === undefined)
      host.style.removeProperty('--war-empty-state-sticky-offset');
    else
      host.style.setProperty(
        '--war-empty-state-sticky-offset',
        `${clamp(host.stickyOffset, 0, 1000)}px`,
      );
  }
}

/** Executes updated for WarEmptyState. @exception default-path */
export function updated(
  host: EmptyStateHost,
  changed: Map<PropertyKey, unknown>,
): void {
  const resolved = host.resolvedTheme;
  if (resolved) host.dataset.resolvedTheme = resolved;
  else delete host.dataset.resolvedTheme;
  if (host.updateStarted !== undefined) {
    const duration = performance.now() - host.updateStarted;
    const budget = clamp(host.renderBudget ?? 8, 1, 1000, 8);
    host.latestPerf = { duration, budget, overBudget: duration > budget };
  }
  applyFeedAnimation(host, changed);
  if (!host.hasAttribute('tabindex')) host.tabIndex = -1;
  host.syncAccessibility();
  host.restoreFocus(host.focusBeforeUpdate);
  host.focusBeforeUpdate = null;
  const locale = host.activeLocale;
  if (host.renderedLocale && host.renderedLocale !== locale)
    host.emit('localechange', { locale, direction: host.messageDirection });
  host.renderedLocale = locale;
  const visible = host.canRender;
  host.dataset.state = host.dataState ?? (visible ? 'empty' : 'hidden');
  if (visible === host.visible) return;
  host.visible = visible;
  host.recordEvent(visible ? 'show' : 'hide');
  host.emit(visible ? 'show' : 'hide', { state: host.dataState ?? 'empty' });
}

/** Executes willUpdate for WarEmptyState. @exception default-path */
export function willUpdate(
  host: EmptyStateHost,
  changed: Map<PropertyKey, unknown>,
): void {
  host.focusBeforeUpdate =
    host.shadowRoot?.activeElement ?? host.focusedControl;
  if (changed.has('tooltip')) host.tooltipOpen = false;
  if (changed.has('announceLevel') && host.announceLevel === 'off') {
    clearTimeout(host.announcementTimer);
    host.renderRoot.querySelector('#announcement')?.replaceChildren();
    host.committedAnnouncement = '';
  }
  host.updateStarted =
    host.renderBudget === undefined ? undefined : performance.now();
  if (!host.testHooks) host.recordedEvents.length = 0;
  if (changed.has('lazyParts')) host.connectVisibility();
  if (changed.has('resizeMode') || changed.has('minSize')) host.connectResize();
  host.syncDismissal();
  if (
    changed.has('clock') ||
    changed.has('retryIn') ||
    changed.has('undo') ||
    changed.has('type') ||
    changed.has('loading')
  )
    host.startActionTimers();
  syncMedia(host, changed);
  applyLayoutEnums(host);
  if (changed.has('for')) {
    const target = text(host.for).trim();
    host.for = target && !/\s/.test(target) ? target : undefined;
    host.bindTarget();
  }
  syncStickyOffset(host, changed);
  if (
    changed.has('loading') ||
    changed.has('delay') ||
    changed.has('clock') ||
    changed.has('state') ||
    changed.has('boundData')
  )
    host.updateSkeleton();
  host.tone = enumOr(host.tone, WAR_TONES, undefined);
  host.appearance = enumOr(host.appearance, WAR_APPEARANCES, undefined);
  host.size = enumOr(host.size, WAR_SIZES, undefined);
  host.shape = enumOr(host.shape, WAR_SHAPES, undefined);
  handleBackOnline(host, changed);
}
