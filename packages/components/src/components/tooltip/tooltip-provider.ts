import { composedParent, milliseconds, resolveTooltipElement } from './tooltip-geometry.js';
import type { TooltipHost } from './tooltip-host.js';
import { tooltipAncestor } from './tooltip-integration.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { languageName } from './tooltip-locale.js';
import { handleDelay, hasTrigger } from './tooltip-opening.js';
import { syncPositioning } from './tooltip-positioning-state.js';
import { WarTooltipProvider } from './war-tooltip-provider.js';

/** Executes announceLocale for WarTooltip. @exception default-path */
export function emitLocaleAnnouncement(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  const next = {
    locale: host.localize.locale,
    direction: host.currentDirection(),
  };
  const previous = internals.seenLocale;
  internals.seenLocale = next;
  if (
    !previous ||
    (previous.locale === next.locale && previous.direction === next.direction)
  )
    return;
  const status = host.renderRoot.querySelector('[data-locale-status]');
  if (status)
    status.textContent = host.localize.message('tooltipLocaleChanged', {
      language: languageName(next.locale),
    });
  host.emit('locale-change', { ...next, previous: previous.locale });
  if (internals.visible) syncPositioning(host);
}

/** Executes connectProvider for WarTooltip. @exception default-path */
export function syncProvider(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  const explicit = host.provider
    ? resolveTooltipElement(host, host.provider)
    : undefined;
  const provider =
    explicit instanceof WarTooltipProvider
      ? explicit
      : tooltipAncestor(
          composedParent(host),
          (element): element is WarTooltipProvider =>
            element instanceof WarTooltipProvider,
        );
  if (provider === internals.provider) return;
  internals.stopProvider?.();
  internals.provider = provider;
  internals.stopProvider = provider?.subscribe(() => {
    if (provider.isConnected) internals.providerUpdated();
    else syncProvider(host);
  });
  internals.providerUpdated();
}

/** Handles providerUpdated callback for WarTooltip. */
export function handleProviderUpdate(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  host.requestUpdate();
  if (internals.visible) syncPositioning(host);
  else if (internals.overTrigger && hasTrigger(host, 'hover'))
    handleDelay(host, true, milliseconds(host.openDelay, 400), 'hover');
}
