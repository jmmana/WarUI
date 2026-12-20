import { windows } from './window-manager.js';
import { text, formatNumber, formatDate, length, plural, describe, describeChanges, announce, rtl, syncLocale } from './window-locale.js';
import { getWindowHost } from './window-host.js';
import { type WarWindowSnapshot, type WarWindowCause } from './window-types.js';
import { keymap } from './window-keyboard.js';
import { type WarWindowSize, type WarWindowLimits, type WarWindowBounds } from './window-geometry.js';
import { area, limits, origin, initialBounds, getBounds, setBounds, moveTo, resizeTo, applyPreset, resetLayout, fit, refit, applyBounds } from './window-bounds.js';
import { getState, setState, persist } from './window-state.js';
import { show, close, request, guard, confirmDiscard, fail, flash, resume } from './window-visibility.js';
import { WindowStateBase } from './window-base-state.js';
import type { WarWindow } from './war-window.js';

/** Holds the locale, bounds, presets, show and close members of the window. */
export class WindowLayoutBase extends WindowStateBase {
  override connectedCallback(): void {
    super.connectedCallback();
    windows.register(this as unknown as WarWindow);
    this.addEventListener('keydown', getWindowHost(this).onKeydown);
    this.addEventListener('pointerdown', getWindowHost(this).onActivate);
    this.addEventListener('focusin', getWindowHost(this).onActivate);
    this.addEventListener('dragover', getWindowHost(this).onDragOver);
    this.addEventListener('dragleave', getWindowHost(this).onDragLeave);
    this.addEventListener('drop', getWindowHost(this).onDrop);
    this.addEventListener('dragstart', getWindowHost(this).onDragStart);
    const view = this.ownerDocument.defaultView;
    const rescue = (): void => this.refit();
    view?.addEventListener('resize', rescue);
    const observer =
      typeof ResizeObserver === 'function' && this.parentElement
        ? new ResizeObserver(rescue)
        : null;
    if (this.parentElement) observer?.observe(this.parentElement);
    const hidden = (): void => getWindowHost(this).syncVisibility();
    this.ownerDocument.addEventListener('visibilitychange', hidden);
    this.disposables.add(() => {
      view?.removeEventListener('resize', rescue);
      this.ownerDocument.removeEventListener('visibilitychange', hidden);
      observer?.disconnect();
    });
    if (getWindowHost(this).shown) windows.shown(this as unknown as WarWindow);
    this.addEventListener('pointerenter', this.pause);
    this.addEventListener('pointerleave', this.resume);
    this.addEventListener('focusin', this.pause);
    this.addEventListener('focusout', this.resume);
    const route = (): void => getWindowHost(this).readUrl();
    view?.addEventListener('hashchange', route);
    view?.addEventListener('popstate', route);
    this.disposables.add(() => {
      view?.removeEventListener('hashchange', route);
      view?.removeEventListener('popstate', route);
      clearTimeout(getWindowHost(this).timer);
      clearTimeout(getWindowHost(this).flashTimer);
      getWindowHost(this).popup?.close();
    });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    getWindowHost(this).release();
    if (!getWindowHost(this).transferring) windows.unregister(this as unknown as WarWindow);
  }

  /** A built-in string, after per-window overrides and the pseudo-locale. */
  text(key: string): string { return text(getWindowHost(this), key); }

  /** Formats a number in the window's locale and numbering system. */
  formatNumber(value: number, options = getWindowHost(this).numberFormat): string { return formatNumber(getWindowHost(this), value, options); }

  formatDate(date: Date): string { return formatDate(getWindowHost(this), date); }

  protected length(px: number): string { return length(getWindowHost(this), px); }

  /** A "{count}" template chosen by the locale's plural category. */
  plural(count: number, forms: Partial<Record<Intl.LDMLPluralRule, string>>) { return plural(getWindowHost(this), count, forms); }

  /** Name, state, position and size as one sentence. */
  describe(): string { return describe(getWindowHost(this)); }

  protected baseline: WarWindowSnapshot | null = null;

  /** What changed since the last call, in words; empty when nothing did. */
  describeChanges(): string { return describeChanges(getWindowHost(this)); }

  /** The keys this window answers to, for help screens. */
  get keymap(): { keys: string; action: string }[] { return keymap(getWindowHost(this)); }

  protected announceTimer: ReturnType<typeof setTimeout> | undefined;

  protected spoken: string[] = [];

  protected announcement = '';

  /** Says something politely; messages arriving together are grouped. */
  announce(message: string): void { announce(getWindowHost(this), message); }

  protected get rtl(): boolean { return rtl(getWindowHost(this)); }

  /** The size of the space the window lives in. */
  area(): WarWindowSize { return area(getWindowHost(this)); }

  protected limits(): WarWindowLimits { return limits(getWindowHost(this)); }

  protected origin(): { x: number; y: number } { return origin(getWindowHost(this)); }

  protected initialBounds(): WarWindowBounds { return initialBounds(getWindowHost(this)); }

  /** Bounds of the normal state, in pixels relative to the area. */
  getBounds(): WarWindowBounds { return getBounds(getWindowHost(this)); }

  /** Applies bounds; non-numbers are ignored and limits always hold. */
  setBounds(next: Partial<WarWindowBounds>, cause: WarWindowCause = 'programmatic',): boolean { return setBounds(getWindowHost(this), next, cause); }

  moveTo(x: number, y: number): boolean { return moveTo(getWindowHost(this), x, y); }

  resizeTo(width: number, height: number): boolean { return resizeTo(getWindowHost(this), width, height); }

  /** Applies a named size from `sizePresets`. */
  applyPreset(name: string): boolean { return applyPreset(getWindowHost(this), name); }

  /** Forgets the stored layout and returns to the declared position. */
  resetLayout(): void { resetLayout(getWindowHost(this)); }

  getState(): WarWindowSnapshot { return getState(getWindowHost(this)); }

  setState(snapshot: Partial<WarWindowSnapshot>): void { setState(getWindowHost(this), snapshot); }

  protected persist(): void { persist(getWindowHost(this)); }

  protected lastLocale = '';

  protected syncLocale(): void { syncLocale(getWindowHost(this)); }

  protected fit(bounds: WarWindowBounds): WarWindowBounds { return fit(getWindowHost(this), bounds); }

  /** Brings the window back inside after the area changed. */
  refit(): void { refit(getWindowHost(this)); }

  protected applyBounds(): void { applyBounds(getWindowHost(this)); }

  async show(cause: WarWindowCause = 'programmatic'): Promise<boolean> { return show(getWindowHost(this), cause); }

  /** Closes unless a listener, a guard or `pinned` refuses. */
  async close(cause: WarWindowCause = 'programmatic'): Promise<boolean> { return close(getWindowHost(this), cause); }

  protected async request(next: boolean, cause: WarWindowCause, fromProperty = false,): Promise<boolean> { return request(getWindowHost(this), next, cause, fromProperty); }

  protected async guard(): Promise<boolean> { return guard(getWindowHost(this)); }

  protected answer: ((discard: boolean) => void) | null = null;

  protected confirmDiscard(): Promise<boolean> { return confirmDiscard(getWindowHost(this)); }

  /** Shows the error panel for this window only and reports `war-error`. */
  fail(error: unknown): void { fail(getWindowHost(this), error); }

  /** Clears the badge-like attention state, or starts a limited flash. */
  flash(times = 3): void { flash(getWindowHost(this), times); }

  protected readonly pause = (): void => clearTimeout(getWindowHost(this).timer);

  protected readonly resume = (): void => resume(getWindowHost(this));
}
