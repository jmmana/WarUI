import { resolveMessage, formatMessage, getFallbackReport, loadLocale, setLocale } from './transfer-list-messages.js';
import { getTransferListHost } from './transfer-list-host.js';
import { type PropertyValues } from 'lit';
import { handleWillUpdate, handleUpdated } from './transfer-list-lifecycle.js';
import { getResolvedTheme, getComputedTokens, setTokens, handleResetTokens, getActiveStyles } from './transfer-list-theme.js';
import { type WarTransferTokenOverrides } from './transfer-theme.js';
import { getPerfSnapshot } from './transfer-list-perf.js';
import { getTotalCount, handleAbortPending, handleReload, handleRetry, loadMore, setPage } from './transfer-list-remote.js';
import { type WarTransferListTemplateResult } from './transfer-list-api-types.js';
import { render } from './transfer-list-render-root.js';
import { TransferListFormBase } from './transfer-list-base-form.js';

/** Messages, theme, remote loading, diagnostics and the update cycle of the transfer list. */
export class TransferListViewBase extends TransferListFormBase {
  /** The unformatted pattern a key resolves to. */
  resolveMessage(key: string): string | undefined { return resolveMessage(getTransferListHost(this), key); }

  /** Formats a bundle key, or a raw pattern, with the active locale. */
  formatMessage(keyOrPattern: string, values: Record<string, string | number> = {},): string { return formatMessage(getTransferListHost(this), keyOrPattern, values); }

  /** The keys that fell back to another locale. */
  getFallbackReport(): Array<{ key: string; requested: string; from: string }> { return getFallbackReport(getTransferListHost(this)); }

  /** Loads a locale pack on demand; resolves false when it cannot load. */
  async loadLocale(locale: string): Promise<boolean> { return loadLocale(getTransferListHost(this), locale); }

  /** Loads the pack, then switches the locale. */
  async setLocale(locale: string): Promise<void> { return setLocale(getTransferListHost(this), locale); }

  override willUpdate(changed: PropertyValues): void { handleWillUpdate(getTransferListHost(this), changed); }

  override updated(): void { handleUpdated(getTransferListHost(this)); }

  /** The theme in effect: the option, else the nearest ancestor scope. */
  get resolvedTheme(): string | undefined { return getResolvedTheme(getTransferListHost(this)); }

  /** The documented tokens with their current computed values. */
  getComputedTokens(): Array<{ name: string; value: string; fallback: string; global: string; }> { return getComputedTokens(getTransferListHost(this)); }

  /** Sets instance-scoped token overrides. */
  setTokens(tokens: WarTransferTokenOverrides): void { setTokens(getTransferListHost(this), tokens); }

  resetTokens(): void { handleResetTokens(getTransferListHost(this)); }

  /** The stylesheets currently in effect (the structural one when unstyled). */
  getActiveStyles(): string[] { return getActiveStyles(getTransferListHost(this)); }

  /** The recorded render, filter and transfer samples. */
  getPerfSnapshot(): { samples: Array<Record<string, unknown>>; enabled: boolean; } { return getPerfSnapshot(getTransferListHost(this)); }

  get totalCount(): number | undefined { return getTotalCount(getTransferListHost(this)); }

  /** Aborts the request in flight, if any. */
  abortPending(): void { handleAbortPending(getTransferListHost(this)); }

  /** Reloads the data from the first request. */
  reload(): Promise<void> { return handleReload(getTransferListHost(this)); }

  /** Re-requests the failed request only. */
  retry(): Promise<void> { return handleRetry(getTransferListHost(this)); }

  /** Appends the next batch in infinite mode; one request at a time. */
  async loadMore(): Promise<void> { return loadMore(getTransferListHost(this)); }

  /** Shows another page in paged mode. */
  setPage(n: number): void { setPage(getTransferListHost(this), n); }

  protected override render(): WarTransferListTemplateResult { return render(getTransferListHost(this)); }
}
