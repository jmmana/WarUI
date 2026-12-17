import { toasterRegions } from './toaster-constants.js';
import { resolveToastLayout } from './toast-responsive.js';
import { warnToast } from './toast-warnings.js';
import { formatMessage } from '@warlockcode/warui-core';
import type { WarToastAnnouncement } from './toast-announce.js';
import { createToaster, type WarToasterStore, type WarToasterConfig } from './toast-store.js';
import { pseudoLocalize } from './toaster-constants.js';
import type { ToasterHost } from './toaster-host.js';
import type { WarToaster } from './war-toaster.js';

/** Computes store for WarToaster. */
export function store(host: ToasterHost): WarToasterStore {
  return createToaster({ id: host.toasterId });
}

/** Executes resolvePortal for WarToaster. */
export function resolvePortal(host: ToasterHost): Element | undefined {
  const target = host.portalTarget;
  if (target === undefined || host.disablePortal) return undefined;
  const doc = host.ownerDocument;
  const found =
    typeof target === 'string'
      ? doc.querySelector(target)
      : typeof target === 'function'
        ? target()
        : target;
  if (found) return found;
  warnToast(
    'WT-W013',
    `portalTarget ${String(typeof target === 'string' ? target : 'value')} not found.`,
  );
  return doc.body;
}

/** Executes applyResponsive for WarToaster. */
export function applyResponsive(host: ToasterHost): void {
  if (!host.responsive && host.fullWidthBelow === undefined) {
    host.effectiveMax = undefined;
    host.toggleAttribute('data-full-width', false);
    return;
  }
  if (
    !host.baseRule ||
    (host.baseRule.applied ?? host.baseRule.position) !== host.position
  )
    host.baseRule = { position: host.position };
  const layout = resolveToastLayout(
    host.viewportWidth,
    host.responsive,
    host.breakpoints,
    host.fullWidthBelow,
  );
  const next = layout.position ?? host.baseRule.position;
  host.baseRule.applied = next;
  if (host.position !== next) host.position = next;
  host.effectiveMax = layout.maxVisible;
  host.toggleAttribute('data-full-width', layout.fullWidth);
  host.dataset['breakpoints'] = layout.matched.join(' ');
}

/** Syncs announcer configuration and localized severity labels to the bound store. */
function syncAnnouncerConfig(host: ToasterHost): void {
  host.bound?.announcer.configure({
    ...(host.announceSeverity !== undefined && { severityPrefix: host.announceSeverity }),
    ...(host.minAnnounceGap !== undefined && { minAnnounceGap: host.minAnnounceGap }),
    ...(host.batchThreshold !== undefined && { batchThreshold: host.batchThreshold }),
    ...(host.batchTemplate !== undefined && { batchTemplate: host.batchTemplate }),
    severityLabels: Object.fromEntries(
      ['info', 'success', 'warning', 'error', 'loading'].map((type) => [type, host.text(`toastType_${type}`)]),
    ),
  });
}

/** Executes willUpdate for WarToaster. */
export function willUpdate(host: ToasterHost): void {
  if (host.bound && host.bound.id !== host.toasterId) host.bind();
  host.applyResponsive();
  host.toggleAttribute(
    'unstyled',
    host.styleStrategy === 'none' || host.hasAttribute('unstyled'),
  );
  if (host.nonce)
    (globalThis as { litNonce?: string }).litNonce ??= host.nonce;
  const config: Partial<WarToasterConfig> = {
    maxVisible: host.effectiveMax ?? host.maxVisible,
    defaultDuration: host.defaultDuration,
    durationByType: host.durationByType,
    queueOverflow: host.queueOverflow,
    dedupeWindow: host.dedupeWindow,
    groupThreshold: host.groupThreshold,
    hookTimeout: host.hookTimeout,
    minDuration: host.minDuration,
    maxDuration: host.maxDuration,
    readingSpeed: host.readingSpeed,
    durationScale: host.durationScale,
    actionDuration: host.actionDuration,
    timerStart: host.timerStart,
    bypassPriority: host.bypassPriority,
    maxQueued: host.maxQueued,
    maxMessageLength: host.maxMessageLength,
    normalizeText: host.normalizeText,
    enterDuration: host.enterDuration,
    exitDuration: host.exitDuration,
    locale: host.localize.locale,
    reducedMotion: host.reducedMotion,
    reducedMotionDurationMultiplier: host.reducedMotionDurationMultiplier,
  };
  for (const key of Object.keys(config) as (keyof WarToasterConfig)[])
    if (config[key] === undefined) delete config[key];
  host.bound?.configure(config);
  syncAnnouncerConfig(host);
}

/** Executes writeLive for WarToaster. */
export function writeLive(host: ToasterHost, announcement: WarToastAnnouncement): void {
  host.emit('toast-announce', announcement);
  if (host.liveRegions === 'off') return;
  if (!host.liveUsed) {
    host.liveUsed = true;
    void host.updateComplete.then(() => host.writeLive(announcement));
    return;
  }
  const target = host.shadowRoot?.querySelector<HTMLElement>(
    `[data-live="${announcement.politeness}"]`,
  );
  if (!target) return;
  // Clearing first makes the same text speak again.
  target.textContent = '';
  setTimeout(() => (target.textContent = announcement.text), 20);
}

/** Executes text for WarToaster. */
export function text(host: ToasterHost, key: string, values: Record<string, string | number> = {}) {
  const custom = host.messages;
  const own = custom && Object.hasOwn(custom, key) ? custom[key] : undefined;
  const result =
    own === undefined
      ? host.localize.message(key, values)
      : formatMessage(own, host.localize.locale, values);
  return host.pseudo ? pseudoLocalize(result) : result;
}

/** Executes bind for WarToaster. */
export function bind(host: ToasterHost): void {
  host.unbind();
  const store = host.store;
  host.bound = store;
  host.release = [
    store.subscribe(() => host.requestUpdate()),
    store.announcer.subscribe((announcement) => host.writeLive(announcement)),
    store.onSecurity((event) =>
      host.emit(`toast-${event.type}`, {
        id: event.id,
        detail: event.detail,
      }),
    ),
    store.on('removed', (event) =>
      host.emit('toast-removed', {
        id: event.id,
        reason: event.reason ?? '',
      }),
    ),
  ];
  // Apply the element's settings before queued toasts are shown.
  host.willUpdate();
  host.release.push(store.mount());
  host.requestUpdate();
}

/** Executes unbind for WarToaster. */
export function unbind(host: ToasterHost): void {
  for (const release of host.release) release();
  host.release = [];
  host.bound = undefined;
}

/** Executes setTheme for WarToaster. */
export function setTheme(host: ToasterHost, theme: string): void {
  host.theme = theme;
}

/** Computes resolvedTheme for WarToaster. */
export function resolvedTheme(host: ToasterHost): string {
  if (host.theme !== 'auto') return host.theme;
  const media = (query: string) =>
    typeof matchMedia === 'function' && matchMedia(query).matches;
  if (media('(prefers-contrast: more)')) return 'high-contrast';
  return media('(prefers-color-scheme: dark)') ? 'dark' : 'light';
}

/** Executes applyTheme for WarToaster. */
export function applyTheme(host: ToasterHost): void {
  if (host.theme === 'auto') host.removeAttribute('data-war-theme');
  else host.setAttribute('data-war-theme', host.theme);
  const resolved = host.resolvedTheme;
  if (resolved !== host.resolved) {
    host.resolved = resolved;
    host.emit('toast-theme-resolved', { theme: resolved });
  }
}

/** Moves the toaster into its configured portal container if needed. */
export function prepareToasterPortal(host: ToasterHost): boolean {
    if (!host.portalling) {
      const target = host.resolvePortal();
      if (target && host.parentNode !== target) {
        host.portalling = true;
        target.appendChild(host);
        host.portalling = false;
        host.dispatchEvent(
          new CustomEvent('war-toaster-portal-mounted', {
            bubbles: true,
            composed: true,
            detail: { target },
          }),
        );
        return true;
      }
    }
  return false;
}

/** Registers theme media and viewport resize listeners on connect. */
function bindSystemAndResizeListeners(host: ToasterHost): void {
    host.bind();
    toasterRegions.add(host);
    host.disposables.add(() => toasterRegions.delete(host));
    const system = ['(prefers-color-scheme: dark)', '(prefers-contrast: more)']
      .map((query) =>
        typeof matchMedia === 'function' ? matchMedia(query) : undefined,
      )
      .filter((media): media is MediaQueryList => media !== undefined);
    const onSystem = () => host.applyTheme();
    for (const media of system) media.addEventListener?.('change', onSystem);
    host.disposables.add(() => {
      for (const media of system)
        media.removeEventListener?.('change', onSystem);
    });
    const doc = host.ownerDocument;
    const viewWindow = doc.defaultView;
    const onResize = () => {
      host.viewportWidth = viewWindow?.innerWidth ?? 0;
      host.requestUpdate();
    };
    onResize();
    viewWindow?.addEventListener('resize', onResize);
    host.disposables.add(() =>
      viewWindow?.removeEventListener('resize', onResize),
    );
}

/** Registers store, system, resize, visibility, focus, and hotkey listeners on connect. */
export function setupToasterListeners(host: ToasterHost): void {
  bindSystemAndResizeListeners(host);
  const doc = host.ownerDocument;
  const viewWindow = doc.defaultView;
    const visibility = () => {
      if (host.noPauseOnPageHidden) return;
      if (doc.visibilityState === 'hidden')
        host.bound?.pause(undefined, 'page');
      else host.bound?.resume(undefined, 'page');
    };
    doc.addEventListener('visibilitychange', visibility);
    const view = doc.defaultView;
    const blur = () => {
      if (host.pauseOnBlur) host.bound?.pause(undefined, 'blur');
    };
    const focus = () => host.bound?.resume(undefined, 'blur');
    const onFocusChange = () => host.scheduleObscureCheck();
    doc.addEventListener('focusin', onFocusChange);
    host.disposables.add(() => {
      doc.removeEventListener('focusin', onFocusChange);
      if (host.obscureFrame !== undefined)
        viewWindow?.cancelAnimationFrame?.(host.obscureFrame);
    });
    const key = (event: KeyboardEvent) => host.onHotkey(event);
    view?.addEventListener('blur', blur);
    view?.addEventListener('focus', focus);
    doc.addEventListener('keydown', key);
    host.disposables.add(() => {
      view?.removeEventListener('blur', blur);
      view?.removeEventListener('focus', focus);
      doc.removeEventListener('keydown', key);
      clearInterval(host.ticker);
      host.ticker = undefined;
      clearInterval(host.stampTicker);
      host.stampTicker = undefined;
      doc.removeEventListener('visibilitychange', visibility);
      host.unbind();
    });
}
