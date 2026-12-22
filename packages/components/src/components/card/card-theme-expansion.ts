import type { CardHost } from './card-host.js';
import {
  type CardResourceReport,
  cardScheduler,
  type CardMetrics,
  type CardTestPart,
} from './card-reliability.js';
import {
  syncHostTheme,
  type WarCardDensity,
  CARD_DENSITIES,
  regionDensity,
  type BrandOptions,
  type CardTokenReport,
  planBrand,
  type CardTokenInfo,
  inspect,
  planTokenMap,
} from './card-theme.js';
import { enumOr } from '../../base/variants.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { uniqueMessages } from './card-integration.js';
import type { WarCard } from './war-card.js';
import { contentSummary } from './card-group.js';
import { handleFailure } from './card-content-phase-tabs.js';
import { renderName } from './card-announce-format-menu.js';
import { syncDimensions } from './card-media-render.js';
import { applyFlash, focusInside } from './card-selection-announce.js';
import { handleAfterUpdate, applyReliabilityPreparation, updateReliability } from './card-reliability-animation.js';
import { syncValidationMessages, applyInitialExpanded } from './card-input-events.js';

/** Computes resources for WarCard. */
export function getResources(host: CardHost): CardResourceReport {
  return {
    timers:
      [host.announceTimer, host.flashTimer, host.pressTimer].filter(
        (timer) => timer !== undefined,
      ).length + (host.releaseCancel ? 1 : 0),
    observers: [
      host.observer,
      host.resizer,
      host.lazyObserver,
      host.viewObserver,
    ].filter(Boolean).length,
    listeners: host.bound.size,
    scheduled: (cardScheduler.has(host) ? 1 : 0) + (host.animation ? 1 : 0),
    cached:
      (host.lastWidth > 0 ? 1 : 0) +
      (host.sizeNow ? 1 : 0) +
      (host.pendingSize ? 1 : 0) +
      (host.near ? 1 : 0) +
      (host.realised ? 1 : 0),
  };
}
/** Computes queued for WarCard. */
export function getQueued(host: CardHost): boolean {
  return cardScheduler.isQueued(host);
}
/** Computes size for WarCard. */
export function getSize(
  host: CardHost,
): { width: number; height: number } | undefined {
  return host.sizeNow ? { ...host.sizeNow } : undefined;
}
/** Computes contentState for WarCard. */
export function getContentState(host: CardHost): 'ready' | 'deferred' {
  return host.contentPhase;
}
/** Computes lastMetricsReport for WarCard. */
export function getLastMetricsReport(host: CardHost): CardMetrics | undefined {
  return host.lastMetrics ? { ...host.lastMetrics } : undefined;
}
/** Executes testPart for WarCard. */
export function getTestPart(
  host: CardHost,
  part: CardTestPart,
): HTMLElement | null {
  return (
    host.shadowRoot?.querySelector<HTMLElement>(`[part~="${part}"]`) ?? null
  );
}
/** Executes syncTheme for WarCard. */
export function syncTheme(host: CardHost): void {
  host.themeApplied = syncHostTheme(host, host.theme, host.themeApplied);
}
/** Computes effectiveDensity for WarCard. */
export function getEffectiveDensity(host: CardHost): WarCardDensity {
  return (
    (CARD_DENSITIES as readonly unknown[]).includes(host.density)
      ? host.density
      : (regionDensity(host) ??
        enumOr(
          (WarUIConfig.get() as { density?: unknown }).density,
          CARD_DENSITIES,
          'comfortable',
        ))
  ) as WarCardDensity;
}
/** Executes syncOwnTokens for WarCard. */
export function syncOwnTokens(host: CardHost): void {
  const next = new Map([...host.mapped, ...host.brand]);
  for (const name of host.written)
    if (!next.has(name)) host.style.removeProperty(name);
  for (const [name, value] of next) host.style.setProperty(name, value);
  host.written = new Set(next.keys());
}
/** Executes applyBrandTokens for WarCard. */
export function applyBrandTokens(
  host: CardHost,
  tokens: Record<string, string> | null | undefined,
  options?: BrandOptions,
): CardTokenReport {
  const { entries, report } = planBrand(tokens, options);
  if (report.ok) host.brand = entries;
  host.brandResult = report;
  syncOwnTokens(host);
  return report;
}
/** Computes controlMode for WarCard. */
export function getControlMode(host: CardHost): 'controlled' | 'uncontrolled' {
  return host.controlled ? 'controlled' : 'uncontrolled';
}
/** Computes hydrated for WarCard. */
export function getHydrated(host: CardHost): boolean {
  return host.hasAttribute('data-hydrated');
}
/** Expands the card body. */
export function applyExpand(
  host: CardHost,
  options: { immediate?: boolean } = {},
): void {
  setExpanded(host, true, options.immediate === true);
}
/** Collapses the card body. */
export function applyCollapse(host: CardHost): void {
  setExpanded(host, false);
}
/** Executes toggleExpanded for WarCard. */
export function toggleExpanded(host: CardHost): boolean {
  const next = !(host.expanded || host.queued);
  setExpanded(host, next);
  return next;
}
/** Executes setExpanded for WarCard. */
export function setExpanded(
  host: CardHost,
  next: boolean,
  immediate = false,
): void {
  if (!host.collapsible) return;
  if (!next && cardScheduler.dequeue(host)) syncQueued(host);
  if (host.expanded === next) return;
  if (next && !immediate && cardScheduler.limit > 0) {
    const since = host.metricsOn ? host.time() : 0;
    cardScheduler.request(host, () => applyExpanded(host, true, since), {
      now: since,
    });
    syncQueued(host);
    return;
  }
  applyExpanded(host, next);
}
/** Executes applyExpanded for WarCard. */
export function applyExpanded(
  host: CardHost,
  next: boolean,
  since?: number,
): void {
  syncQueued(host);
  if (!host.isConnected || !host.collapsible || host.expanded === next) {
    cardScheduler.settle(host);
    return;
  }
  host.queuedMs =
    since !== undefined && host.metricsOn
      ? Math.max(0, host.time() - since)
      : 0;
  host.holding = cardScheduler.limit > 0 && next;
  host.expanded = next;
  host.emit('expand-change', { expanded: next });
}
/** Executes syncQueued for WarCard. */
export function syncQueued(host: CardHost): void {
  host.toggleAttribute('data-queued', host.queued);
}
/** Computes validationMessages for WarCard. */
export function getValidationMessages(host: CardHost): string[] {
  return uniqueMessages([
    ...host.validationNative,
    ...(Array.isArray(host.validationErrors) ? host.validationErrors : []),
  ]);
}
/** Computes validationMessage for WarCard. */
export function getValidationMessage(host: CardHost): string {
  return host.validationMessages.join(' ');
}
/** Updates the validity of the card from its state. */
export function updateValidation(host: CardHost): void {
  host.validation.show();
}
/** Removes the brand tokens set on the card. */
export function applyBrandTokensClear(host: CardHost): void {
  host.brand = new Map();
  host.brandResult = undefined;
  syncOwnTokens(host);
}
/** Computes tokenReport for WarCard. */
export function getTokenReport(host: CardHost): {
  brand: CardTokenReport | undefined;
  map: CardTokenReport | undefined;
} {
  return { brand: host.brandResult, map: host.mapResult };
}
/** Executes inspectTokens for WarCard. */
export function getInspectTokens(host: CardHost): CardTokenInfo[] {
  return (host.constructor as unknown as typeof WarCard).inspectorEnabled
    ? inspect(host)
    : [];
}
/** Executes willUpdate for WarCard. */
export function willUpdate(
  host: CardHost,
  changed: Map<PropertyKey, unknown>,
): void {
  try {
    applyPreparation(host, changed);
    applyReliabilityPreparation(host, changed);
  } catch (error) {
    handleFailure(host, 'render', error);
  }
}
/** Executes updated for WarCard. */
export function updated(
  host: CardHost,
  changed: Map<PropertyKey, unknown>,
): void {
  if (host.fault?.source === 'render') {
    cardScheduler.settle(host);
    return;
  }
  try {
    handleAfterUpdate(host, changed);
    updateReliability(host, changed);
  } catch (error) {
    handleFailure(host, 'render', error);
    cardScheduler.settle(host);
  }
}
/** Prepares the card theme and tokens before render. */
export function applyPreparation(
  host: CardHost,
  changed: Map<PropertyKey, unknown>,
): void {
  if (!host.hasUpdated) applyInitialExpanded(host);
  else if (changed.has('expanded') && typeof host.expanded !== 'boolean')
    host.expanded =
      host.expanded === undefined || host.expanded === null
        ? false
        : !!host.expanded;
  handleHas(changed, host);
}

/** Handles has for prepare. */
function handleHas(changed: Map<PropertyKey, unknown>, host: CardHost) {
  if (changed.has('validationErrors')) syncValidationMessages(host);
  if (changed.has('theme')) syncTheme(host);
  if (changed.has('tokenMap')) {
    const { entries, report } = planTokenMap(host.tokenMap);
    host.mapped = entries;
    host.mapResult = host.tokenMap ? report : undefined;
    syncOwnTokens(host);
  }
  if (changed.has('mediaSrc') ||
    changed.has('mediaSrcset') ||
    changed.has('mediaKind'))
    host.mediaState = 'idle';
  if (changed.has('avatar')) host.avatarFailed = false;
  if (changed.has('expanded') && !host.expanded && host.hasUpdated) {
    const body = host.shadowRoot?.querySelector('[part~="body"]');
    host.focusWasInBody = !!body && focusInside(host, body);
  }
  if (host.liveUpdates &&
    host.initialized &&
    (changed.has('heading') || changed.has('subtitle') || changed.has('body'))) {
    const message = host.i18n.message('cardContentUpdated', {
      title: renderName(host),
      text: contentSummary(host),
    });
    host.announcement =
      message === host.announcement ? `${message}\u200b` : message;
    applyFlash(host, false);
  }
  if (changed.has('actionResult')) host.actions?.syncResult();
  if (changed.has('titleLines') ||
    changed.has('bodyLines') ||
    changed.has('lineClamp'))
    host.clampExpanded = false;
  syncDimensions(host);
}
