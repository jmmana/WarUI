import type { ContrastCheck } from '@warlockcode/warui-themes';
import { loadFeature } from '../../base/features.js';
import type * as Theming from './features/theming.js';
import type { TooltipHost } from './tooltip-host.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { apply } from './tooltip-opening.js';
import type { TooltipPaletteReport } from './tooltip-theme.js';
import type { WarTooltipState } from './tooltip-types.js';

/** Computes openDelay for WarTooltip. @exception default-path */
export function openDelay(host: TooltipHost): number {
  const internals = getTooltipInternals(host);
  return (
    internals.ownOpenDelay ??
    internals.provider?.defaults?.openDelay ??
    (host.variant === 'label' ? 0 : 400)
  );
}

/** Updates openDelay on WarTooltip. */
export function setOpenDelay(host: TooltipHost, value: number | undefined): void {
  const internals = getTooltipInternals(host);
  const previous = host.openDelay;
  internals.ownOpenDelay = value;
  host.requestUpdate('openDelay', previous);
}

/** Computes closeDelay for WarTooltip. @exception default-path */
export function closeDelay(host: TooltipHost): number {
  const internals = getTooltipInternals(host);
  return internals.ownCloseDelay ?? internals.provider?.defaults?.closeDelay ?? 120;
}

/** Updates closeDelay on WarTooltip. */
export function setCloseDelay(host: TooltipHost, value: number | undefined): void {
  const internals = getTooltipInternals(host);
  const previous = host.closeDelay;
  internals.ownCloseDelay = value;
  host.requestUpdate('closeDelay', previous);
}

/** Updates placement on WarTooltip. */
export function setPlacement(host: TooltipHost, value: string | undefined): void {
  const internals = getTooltipInternals(host);
  const previous = host.placement;
  internals.ownPlacement = value;
  host.requestUpdate('placement', previous);
}

/** Updates maxWidth on WarTooltip. */
export function setMaxWidth(host: TooltipHost, value: string | number | null): void {
  const internals = getTooltipInternals(host);
  const previous = host.maxWidth;
  internals.ownMaxWidth = value;
  host.requestUpdate('maxWidth', previous);
}

/** Computes open for WarTooltip. @exception default-path */
export function open(host: TooltipHost): boolean {
  const internals = getTooltipInternals(host);
  return internals.open;
}

/** Updates open on WarTooltip. */
export function setOpen(host: TooltipHost, value: boolean): void {
  const internals = getTooltipInternals(host);
  if (internals.emitting) return;
  const next = value === true;
  if (next === internals.open) return;
  const previous = internals.open;
  internals.open = next;
  host.requestUpdate('open', previous);
  if (host.isConnected && host.hasUpdated) apply(host, next, 'property');
}

/** Executes getBrandReport for WarTooltip. */
export async function getBrandReport(host: TooltipHost): Promise< { ok: boolean; contrast: ContrastCheck[]; error?: string } | undefined > {
  const internals = getTooltipInternals(host);
  await loadFeature<typeof Theming>(host, 'theming');
  return internals.theme.brandReport;
}

/** Executes getPaletteReport for WarTooltip. */
export async function getPaletteReport(host: TooltipHost): Promise<TooltipPaletteReport | undefined> {
  const internals = getTooltipInternals(host);
  await loadFeature<typeof Theming>(host, 'theming');
  return internals.theme.paletteReport;
}

/** Executes exportTokens for WarTooltip. */
export async function getExportedTokens(host: TooltipHost, scope = ':root'): Promise<string> {
  const internals = getTooltipInternals(host);
  const theming = await loadFeature<typeof Theming>(host, 'theming');
  return theming?.getThemeExport(
    internals.theme.scheme,
    internals.theme.appliedTokens,
    scope,
  ) ?? '';
}

/** Executes refreshPosition for WarTooltip. */
export function syncPosition(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  internals.position.refresh();
}

/** Executes getState for WarTooltip. @exception default-path */
export function getState(host: TooltipHost): WarTooltipState {
  const internals = getTooltipInternals(host);
  return {
    open: internals.visible,
    requestedOpen: internals.open,
    content: internals.text,
    target: internals.source ?? null,
    position: internals.positionDetail
      ? {
          ...internals.positionDetail,
          middleware: [...internals.positionDetail.middleware],
        }
      : null,
    dataState: internals.rel.dataState,
    paused: internals.rel.paused,
    compact: internals.rel.compact,
    materialised: internals.rel.materialised,
    summary: internals.rel.summary,
    error: host.error,
  };
}

/** Computes error for WarTooltip. @exception default-path */
export function getError(host: TooltipHost): WarTooltipState['error'] {
  const internals = getTooltipInternals(host);
  return internals.asyncError
    ? {
        source: 'loader',
        message: internals.asyncError,
        count: 1,
        tripped: false,
      }
    : internals.rel.failure;
}

