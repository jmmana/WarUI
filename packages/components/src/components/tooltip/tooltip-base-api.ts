import { openDelay, setOpenDelay, closeDelay, setCloseDelay, setPlacement, setMaxWidth, open, setOpen, getBrandReport, getPaletteReport, getExportedTokens, syncPosition, getState, getError } from './tooltip-properties-api.js';
import { type TooltipHost } from './tooltip-host.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { type WarTooltipDefaults } from './tooltip-integration.js';
import { applyOpenRequest, applyDelayClear } from './tooltip-opening.js';
import { type ContrastCheck } from '@warlockcode/warui-themes';
import { type TooltipPaletteReport } from './tooltip-theme.js';
import { type WarTooltipState } from './tooltip-types.js';
import { type WarTooltipLogEntry, type WarTooltipDiagnostics } from './tooltip-reliability.js';
import { syncProvider } from './tooltip-provider.js';
import { applyDelegationReset } from './tooltip-delegation.js';
import { applyPressEnd } from './tooltip-pointer.js';
import { applyBindingDetach } from './tooltip-binding.js';
import { TooltipContentBase } from './tooltip-base-content.js';
import { getTooltipElement } from './tooltip-host.js';

/** Holds the opening, theme reports, state, diagnostics and integration API of the tooltip. */
export class TooltipApiBase extends TooltipContentBase {
  /** Pointer opening delay in milliseconds, with a provider default. @exception default-path */
  get openDelay(): number { return openDelay((this as unknown as TooltipHost)); }

  set openDelay(value: number | undefined) { setOpenDelay((this as unknown as TooltipHost), value); }

  /** Pointer closing delay in milliseconds, with a provider default. @exception default-path */
  get closeDelay(): number { return closeDelay((this as unknown as TooltipHost)); }

  set closeDelay(value: number | undefined) { setCloseDelay((this as unknown as TooltipHost), value); }

  /** Preferred placement, with a provider default. @exception default-path */
  get placement(): string { return getTooltipInternals(getTooltipElement(this)).ownPlacement ?? getTooltipInternals(getTooltipElement(this)).provider?.defaults?.placement ?? 'top'; }

  set placement(value: string | undefined) { setPlacement((this as unknown as TooltipHost), value); }

  /** Optional maximum width for this bubble. @exception default-path */
  get maxWidth(): string | number | null { return getTooltipInternals(getTooltipElement(this)).ownMaxWidth ?? getTooltipInternals(getTooltipElement(this)).provider?.defaults?.maxWidth ?? null; }

  set maxWidth(value: string | number | null) { setMaxWidth((this as unknown as TooltipHost), value); }

  /** Resolved defaults for the positioning surface. @exception default-path */
  get providerDefaults(): WarTooltipDefaults { return getTooltipInternals(getTooltipElement(this)).provider?.defaults ?? {}; }

  /** Requested visibility. Assign while detached to show on connection. @exception default-path */
  get open(): boolean { return open((this as unknown as TooltipHost)); }

  set open(value: boolean) { setOpen((this as unknown as TooltipHost), value); }

  /** Requests display, or emits a request if controlled. */
  show(): boolean { return applyOpenRequest((this as unknown as TooltipHost), true, 'api'); }

  /** Requests hiding, or emits a request if controlled. */
  hide(): boolean { return applyOpenRequest((this as unknown as TooltipHost), false, 'api'); }

  /** Outcome of `brand`: contrast checks, or the error. */
  async getBrandReport(): Promise< { ok: boolean; contrast: ContrastCheck[]; error?: string } | undefined > { return getBrandReport((this as unknown as TooltipHost)); }

  /** Accents picked from `palette` or `colorScale` and their contrast. */
  async getPaletteReport(): Promise<TooltipPaletteReport | undefined> { return getPaletteReport((this as unknown as TooltipHost)); }

  /** Every token in effect as plain CSS for design tools, with contrast data. */
  async exportTokens(scope = ':root'): Promise<string> { return getExportedTokens((this as unknown as TooltipHost), scope); }

  /** Repositions an open tooltip, including when observation is disabled. */
  refreshPosition(): void { syncPosition((this as unknown as TooltipHost)); }

  /** Queries a fresh snapshot without moving focus. @exception default-path */
  getState(): WarTooltipState { return getState((this as unknown as TooltipHost)); }

  /** Last contained failure (renderer, template, formatter, loader or handler), if any. @exception default-path */
  get error(): WarTooltipState['error'] { return getError((this as unknown as TooltipHost)); }

  /** Where the data stands: ready, loading, empty, invalid or partial. */
  get dataState(): WarTooltipState['dataState'] { return getTooltipInternals(getTooltipElement(this)).rel.dataState; }

  /** The most recent events this tooltip emitted; empty when test hooks are off. */
  get eventLog(): WarTooltipLogEntry[] { return getTooltipInternals(getTooltipElement(this)).rel.eventLog; }

  /** Local counters and timings; nothing leaves the page. */
  diagnostics(): WarTooltipDiagnostics { return getTooltipInternals(getTooltipElement(this)).rel.diagnostics(); }

  /** Custom element connect callback. @exception default-path */
  override connectedCallback(): void {
    const internals = getTooltipInternals(getTooltipElement(this));
    super.connectedCallback();
    this.addEventListener('click', internals.onActionClick);
    syncProvider((this as unknown as TooltipHost));
    internals.rel.connected();
    internals.contentObserver = new MutationObserver(internals.onSlotChange);
    internals.contentObserver.observe(getTooltipElement(this), {
      subtree: true,
      childList: true,
      characterData: true,
    });
    if (this.hasUpdated) this.requestUpdate();
  }

  override disconnectedCallback(): void {
    const internals = getTooltipInternals(getTooltipElement(this));
    internals.rel.release();
    this.removeEventListener('click', internals.onActionClick);
    internals.stopProvider?.();
    internals.stopProvider = undefined;
    internals.provider = undefined;
    applyDelegationReset((this as unknown as TooltipHost));
    internals.rel.clock.clearTimeout(internals.feedbackTimer);
    internals.feedback = '';
    internals.positionDetail = null;
    internals.skeleton.clear();
    internals.loadRevision++;
    internals.loadController?.abort();
    internals.loadController = undefined;
    clearTimeout(internals.announceTimer);
    internals.pending.clear();
    applyDelayClear((this as unknown as TooltipHost));
    applyPressEnd((this as unknown as TooltipHost), false);
    applyBindingDetach((this as unknown as TooltipHost));
    internals.targetObserver?.disconnect();
    internals.targetObserver = undefined;
    internals.contentObserver?.disconnect();
    internals.contentObserver = undefined;
    internals.position.stop();
    internals.releaseGroup?.();
    internals.releaseGroup = undefined;
    internals.visible = false;
    super.disconnectedCallback();
  }
}
