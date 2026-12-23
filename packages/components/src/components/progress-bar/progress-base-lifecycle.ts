import type { WarProgressBar } from './war-progress-bar.js';
import type * as Interaction from './features/interaction.js';
import { type PropertyValues } from 'lit';
import type { MessageValues } from '@warlockcode/warui-core';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { ProgressZone } from './progress-model.js';
import { getProgressBarHost } from './progress-host.js';
import { formData, setValue, increment, complete, fail, pause, resume, cancel, reset, snapshot } from './progress-api.js';
import { range, ratioOf, at, state, text, number, percent, failure, display, valueText, delta, zone, store, restore, later, tick, reveal, visibility } from './progress-metrics.js';
import { accept, count, willUpdate, announce, updated } from './progress-lifecycle.js';
import { renderTrack, accessibleName, render } from './progress-render.js';

/** Campos privados, ciclo de vida de Lit, métricas, eventos y renderizado de `WarProgressBar`. */
export class ProgressBaseLifecycle extends WarElement {
  private readonly localize = new LocalizeController(this);

  private form: HTMLFormElement | null = null;

  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();

  private samples: { at: number; value: number }[] = [];

  private milestone = -1;

  private spoken = 0;

  private startedAt = 0;

  private shownAt = 0;

  private lastPaint = -Infinity;

  private lastState = '';

  private frame = 0;

  private renders = 0;

  /** Starts the clock and sample history when the element connects. @exception default-path */
  override connectedCallback(): void {
    super.connectedCallback();
    getProgressBarHost(this).startedAt = getProgressBarHost(this).clock();
    getProgressBarHost(this).samples = [];
    this.restore();
    getProgressBarHost(this).form = this.closest('form');
    getProgressBarHost(this).form?.addEventListener('formdata', this.formData);
    this.ownerDocument.addEventListener('visibilitychange', this.visibility);
    if (getProgressBarHost(this).showDelay > 0) {
      this.toggleAttribute('data-hidden', true);
      this.later('show', getProgressBarHost(this).showDelay, () => this.reveal());
    } else getProgressBarHost(this).shownAt = getProgressBarHost(this).clock();
    if (getProgressBarHost(this).showElapsed) this.tick();
  }

  /** Removes listeners and clears timers when the element disconnects. @exception default-path */
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.ownerDocument.removeEventListener('visibilitychange', this.visibility);
    for (const timer of getProgressBarHost(this).timers.values()) clearTimeout(timer);
    getProgressBarHost(this).timers.clear();
    cancelAnimationFrame?.(getProgressBarHost(this).frame);
    getProgressBarHost(this).form?.removeEventListener('formdata', this.formData);
  }

  /**
   * Adds the value to the form data on submit.
   * @exception sync-public-contract: form formdata listener must append during the dispatch.
   */
  private readonly formData = (event: FormDataEvent): void => formData(getProgressBarHost(this), event);

  /**
   * Sets the value and returns the clamped result.
   * @exception sync-public-contract: public method WarProgressBar.setValue() hands its result or effect to the caller at once.
   */
  setValue(value: number): number { return setValue(getProgressBarHost(this), value); }

  /**
   * Runs increment on the bar.
   * @exception sync-public-contract: public method WarProgressBar.increment() hands its result or effect to the caller at once.
   */
  increment(by = getProgressBarHost(this).step): number { return increment(getProgressBarHost(this), by); }

  /**
   * Runs complete on the bar.
   * @exception sync-public-contract: public method WarProgressBar.complete() hands its result or effect to the caller at once.
   */
  complete(): void { complete(getProgressBarHost(this)); }

  /**
   * Runs fail on the bar.
   * @exception sync-public-contract: public method WarProgressBar.fail() hands its result or effect to the caller at once.
   */
  fail(message = ''): void { fail(getProgressBarHost(this), message); }

  /**
   * Runs pause on the bar.
   * @exception sync-public-contract: public method WarProgressBar.pause() hands its result or effect to the caller at once.
   */
  pause(): void { pause(getProgressBarHost(this)); }

  /**
   * Runs resume on the bar.
   * @exception sync-public-contract: public method WarProgressBar.resume() hands its result or effect to the caller at once.
   */
  resume(): void { resume(getProgressBarHost(this)); }

  /**
   * Runs cancel on the bar.
   * @exception sync-public-contract: public method WarProgressBar.cancel() hands its result or effect to the caller at once.
   */
  cancel(): void { cancel(getProgressBarHost(this)); }

  /**
   * Runs reset on the bar.
   * @exception sync-public-contract: public method WarProgressBar.reset() hands its result or effect to the caller at once.
   */
  reset(): void { reset(getProgressBarHost(this)); }

  /**
   * Plain data describing what is shown, for tests and bug reports.
   * @exception sync-public-contract: public method WarProgressBar.snapshot() hands its result or effect to the caller at once.
   */
  snapshot(): { value: number; min: number; max: number; percent: number; state: string; text: string; renders: number; } { return snapshot(getProgressBarHost(this)); }

  /** Returns the numeric range of the bar. @exception default-path */
  private get range() { return range(getProgressBarHost(this)); }

  private ratioOf(value: number): number { return ratioOf(getProgressBarHost(this), value); }

  private at(value: number): string { return at(getProgressBarHost(this), value); }

  /** Returns the current state name of the bar. @exception default-path */
  private get state(): string { return state(getProgressBarHost(this)); }

  /** Returns the localized message for a key. @exception default-path */
  private text(key: string, values?: MessageValues): string { return text(getProgressBarHost(this), key, values); }

  private number(value: number, options?: Intl.NumberFormatOptions): string { return number(getProgressBarHost(this), value, options); }

  /** Converts a ratio to a percentage. @exception default-path */
  private percent(ratio: number): number { return percent(getProgressBarHost(this), ratio); }

  private get failure(): string { return failure(getProgressBarHost(this)); }

  /** Returns the displayed value text. @exception default-path */
  private get display(): string { return display(getProgressBarHost(this)); }

  /** Returns the value text for assistive technology. @exception default-path */
  private get valueText(): string { return valueText(getProgressBarHost(this)); }

  private delta(change: number): string { return delta(getProgressBarHost(this), change); }

  /** Returns the color zone that holds the current value. @exception default-path */
  private get zone(): ProgressZone | undefined { return zone(getProgressBarHost(this)); }

  private get store() { return store(getProgressBarHost(this)); }

  /** Restores the saved progress from storage. @exception default-path */
  private restore(): void { restore(getProgressBarHost(this)); }

  private later(key: string, ms: number, run: () => void): void { later(getProgressBarHost(this), key, ms, run); }

  private tick(): void { tick(getProgressBarHost(this)); }

  private reveal(): void { reveal(getProgressBarHost(this)); }

  private readonly visibility = (): void => visibility(getProgressBarHost(this));

  private notify(name: string, detail: Record<string, unknown>): void {
    this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
    getProgressBarHost(this).onUsage?.(name, detail);
  }

  /** Waits for an animation frame before updating when frame sync is on. @exception default-path */
  protected override async scheduleUpdate(): Promise<void> {
    if (getProgressBarHost(this).frameSync && this.hasUpdated)
      await new Promise((resolve) => requestAnimationFrame(resolve));
    await super.scheduleUpdate();
  }

  /** Accepts a changed value and records it. @exception default-path */
  private accept(changed: PropertyValues): void { accept(getProgressBarHost(this), changed); }

  private count(from: number, to: number): void { count(getProgressBarHost(this), from, to); }

  /** Handles changed properties before each render. @exception default-path */
  override willUpdate(changed: PropertyValues): void { willUpdate(getProgressBarHost(this), changed); }

  /** Announces a change to assistive technology. @exception default-path */
  private announce(changed: PropertyValues): void { announce(getProgressBarHost(this), changed); }

  /** Reacts to changed properties after each render. @exception default-path */
  override updated(changed: PropertyValues): void { updated(getProgressBarHost(this), changed); }

  private readonly keydown = (event: KeyboardEvent): void =>
    this.feature<typeof Interaction>('interaction')?.keydown(getProgressBarHost(this) as unknown as WarProgressBar, event);

  private readonly pointer = (event: PointerEvent): void =>
    this.feature<typeof Interaction>('interaction')?.pointer(getProgressBarHost(this) as unknown as WarProgressBar, event);

  /** Renders the track of the bar. @exception default-path */
  private renderTrack() { return renderTrack(getProgressBarHost(this)); }

  /** Returns the accessible name of the bar. @exception default-path */
  private get accessibleName(): string { return accessibleName(getProgressBarHost(this)); }

  override render() { return render(getProgressBarHost(this)); }
}
