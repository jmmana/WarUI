import type * as Theme from './features/theme.js';
import { sanitizeHtml } from './popover-format.js';
import type { WarPopoverState, WarPopoverStats } from './popover-types.js';
import { POPOVER_COUNTS } from './popover-shared.js';
import type { ContrastCheck } from '@warlockcode/warui-themes';
import { loadFeature } from '../../base/features.js';
import type { PopoverPaletteReport } from './popover-theme.js';
import { resolveDataAdapter } from './popover-adapter-resolve.js';
import { getPopoverHost } from './popover-host.js';
import { WarPopoverBaseHandlers } from './popover-base-handlers.js';

/** Description, state, diagnostics, token export and actions on the popover. */
export abstract class WarPopoverBaseReporting extends WarPopoverBaseHandlers {
  /**
   * Plain-text alternative of what the popover shows.
   * @exception sync-public-contract Synchronous element member; callers: popover-base-handlers.ts, popover-base-reporting.ts.
   */
  describe(): string {
    const parts = [
      this.heading,
      this.content,
      this.contentHtml &&
        sanitizeHtml(this.contentHtml, this.ownerDocument).textContent,
      this.textContent?.replace(
        this.querySelector('[slot="trigger"]')?.textContent ?? '',
        '',
      ),
      ...(this.items ?? []).map((item) => item.label),
      ...(this.validationMessages ?? []),
      this.description,
    ];
    return parts
      .map((part) => (part || '').trim())
      .filter(Boolean)
      .join('. ')
      .replace(/\s+/g, ' ');
  }
  /**
   * Describes what changed in the text since the previous call.
   * @exception sync-public-contract Synchronous element member; callers: popover-items-and-sharing.test.ts.
   */
  describeChanges(): string {
    const host = getPopoverHost(this);
    const next = this.describe();
    const before = host.lastSummary;
    host.lastSummary = next;
    if (before === next) return 'No change';
    const summary = before ? `Was: ${before}. Now: ${next}` : `Now: ${next}`;
    host.say(summary);
    return summary;
  }
  /**
   * Snapshot for tests and debugging.
   * @exception sync-public-contract Synchronous element member; callers: popover-items-and-sharing.test.ts, popover-testing.ts.
   */
  getState(): WarPopoverState {
    const host = getPopoverHost(this);
    return {
      open: this.open,
      placement: host.placedAt || this.placement,
      loading: this.loading,
      error: this.error,
      step: this.stepIndex,
      pinned: host.pinned,
    };
  }
  /**
   * Local interaction counts. Nothing is sent anywhere.
   * @exception sync-public-contract Synchronous element member; callers: popover-items-and-sharing.test.ts, war-popover.test.ts.
   */
  getStats(): WarPopoverStats {
    const host = getPopoverHost(this);
    return { ...host.stats, reasons: { ...host.stats.reasons } };
  }
  /**
   * Render and positioning timings of this instance.
   * @exception sync-public-contract Synchronous element member; callers: popover-extras.test.ts, war-popover.test.ts.
   */
  diagnostics(): {
    renders: number;
    positionMs: number;
    frames: number;
    instances: number;
    listeners: number;
  } {
    const host = getPopoverHost(this);
    return {
      renders: host.renders,
      positionMs: host.positionMs,
      frames: host.frames,
      instances: POPOVER_COUNTS.instances,
      listeners: host.anchorCleanup.length + host.openCleanup.length,
    };
  }
  /**
   * The current value of every public style token.
   * @exception sync-public-contract Synchronous element member; callers: popover-items-and-sharing.test.ts.
   */
  exportTokens(): Record<string, string> {
    const style = getComputedStyle(this);
    const names = [
      'background',
      'color',
      'border-color',
      'border-width',
      'radius',
      'shadow',
      'padding',
      'width',
      'max-width',
      'z-index',
      'font-size',
      'font-scale',
      'target-size',
      'backdrop',
    ];
    return Object.fromEntries(
      names.map((name) => [
        `--war-popover-${name}`,
        style.getPropertyValue(`--war-popover-${name}`).trim(),
      ]),
    );
  }
  /** Copies the text alternative to the clipboard. */
  async copy(text = this.describe()): Promise<boolean> {
    const host = getPopoverHost(this);
    try {
      await navigator.clipboard.writeText(text);
      host.say(host.text('popoverCopied'));
      host.fire('action', { id: 'copy' });
      return true;
    } catch (error) {
      host.fire('error', { error: String(error) });
      return false;
    }
  }
  /** Uses the system share sheet, or copies when there is none. */
  async share(): Promise<'shared' | 'copied' | 'failed'> {
    const host = getPopoverHost(this);
    const text = this.describe();
    if (navigator.share) {
      try {
        await navigator.share({ text });
        host.fire('action', { id: 'share' });
        return 'shared';
      } catch {
        return 'failed';
      }
    }
    return (await this.copy(text)) ? 'copied' : 'failed';
  }
  /** Loads lazy content again. */
  async refresh(): Promise<void> {
    const host = getPopoverHost(this);
    if (!this.loadContent) return;
    host.abort?.abort();
    const abort = (host.abort = new AbortController());
    this.loading = true;
    this.error = '';
    host.loaded = false;
    try {
      const content = await this.loadContent(abort.signal, this.format);
      if (abort.signal.aborted) return;
      host.busyContent = content;
      host.loaded = true;
    } catch (error) {
      if (abort.signal.aborted) return;
      this.error = host.text('popoverError');
      host.fire('error', { error: String(error) });
    } finally {
      if (host.abort === abort) this.loading = false;
    }
    await this.updateComplete;
    void this.reposition();
  }
  /**
   * Retries after an error.
   * @exception sync-public-contract Synchronous element member; callers: popover-base-render.ts, war-popover.test.ts.
   */
  retry(): Promise<void> {
    this.error = '';
    return this.refresh();
  }
  /**
   * Moves the tour to a step.
   * @exception sync-public-contract Synchronous element member; callers: features/footer.ts.
   */
  goTo(step: number): void {
    const host = getPopoverHost(this);
    const total = this.steps?.length ?? 0;
    if (step < 0 || step >= total) return;
    this.stepIndex = step;
    host.fire('step', { step });
  }
  /** Contrast report of the current `brand`, or the reason it is invalid. */
  async getBrandReport(): Promise<
    { ok: boolean; contrast: ContrastCheck[]; error?: string } | undefined
  > {
    return (await loadFeature<typeof Theme>(this, 'theme'))?.brandReport(
      this,
    );
  }
  /** How readable the palette accent is on the page. */
  async getPaletteReport(): Promise<PopoverPaletteReport | undefined> {
    return (await loadFeature<typeof Theme>(this, 'theme'))?.paletteReport(
      this,
    );
  }
  /** Brand tokens as a stylesheet block to paste. */
  async getBrandTokensCss(): Promise<string> {
    return (
      (await loadFeature<typeof Theme>(this, 'theme'))?.brandTokensCss(
        this,
      ) ?? ''
    );
  }
  /**
   * The model the popover shows converted back to the shape of `rawData`.
   * @exception sync-public-contract Synchronous element member; callers: popover-extras.test.ts.
   */
  toSource(): unknown {
    const adapter = resolveDataAdapter(this);
    return adapter?.fromModel({
      heading: this.heading,
      content: this.content,
      items: [...(this.items ?? [])],
    });
  }
}
