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

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.ownerDocument.removeEventListener('visibilitychange', this.visibility);
    for (const timer of getProgressBarHost(this).timers.values()) clearTimeout(timer);
    getProgressBarHost(this).timers.clear();
    cancelAnimationFrame?.(getProgressBarHost(this).frame);
    getProgressBarHost(this).form?.removeEventListener('formdata', this.formData);
  }

  private readonly formData = (event: FormDataEvent): void => formData(getProgressBarHost(this), event);

  /** Sets the value and returns the clamped result. */
  setValue(value: number): number { return setValue(getProgressBarHost(this), value); }

  increment(by = getProgressBarHost(this).step): number { return increment(getProgressBarHost(this), by); }

  complete(): void { complete(getProgressBarHost(this)); }

  fail(message = ''): void { fail(getProgressBarHost(this), message); }

  pause(): void { pause(getProgressBarHost(this)); }

  resume(): void { resume(getProgressBarHost(this)); }

  cancel(): void { cancel(getProgressBarHost(this)); }

  reset(): void { reset(getProgressBarHost(this)); }

  /** Plain data describing what is shown, for tests and bug reports. */
  snapshot(): { value: number; min: number; max: number; percent: number; state: string; text: string; renders: number; } { return snapshot(getProgressBarHost(this)); }

  private get range() { return range(getProgressBarHost(this)); }

  private ratioOf(value: number): number { return ratioOf(getProgressBarHost(this), value); }

  private at(value: number): string { return at(getProgressBarHost(this), value); }

  private get state(): string { return state(getProgressBarHost(this)); }

  private text(key: string, values?: MessageValues): string { return text(getProgressBarHost(this), key, values); }

  private number(value: number, options?: Intl.NumberFormatOptions): string { return number(getProgressBarHost(this), value, options); }

  private percent(ratio: number): number { return percent(getProgressBarHost(this), ratio); }

  private get failure(): string { return failure(getProgressBarHost(this)); }

  private get display(): string { return display(getProgressBarHost(this)); }

  private get valueText(): string { return valueText(getProgressBarHost(this)); }

  private delta(change: number): string { return delta(getProgressBarHost(this), change); }

  private get zone(): ProgressZone | undefined { return zone(getProgressBarHost(this)); }

  private get store() { return store(getProgressBarHost(this)); }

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

  protected override async scheduleUpdate(): Promise<void> {
    if (getProgressBarHost(this).frameSync && this.hasUpdated)
      await new Promise((resolve) => requestAnimationFrame(resolve));
    await super.scheduleUpdate();
  }

  private accept(changed: PropertyValues): void { accept(getProgressBarHost(this), changed); }

  private count(from: number, to: number): void { count(getProgressBarHost(this), from, to); }

  override willUpdate(changed: PropertyValues): void { willUpdate(getProgressBarHost(this), changed); }

  private announce(changed: PropertyValues): void { announce(getProgressBarHost(this), changed); }

  override updated(changed: PropertyValues): void { updated(getProgressBarHost(this), changed); }

  private readonly keydown = (event: KeyboardEvent): void =>
    this.feature<typeof Interaction>('interaction')?.keydown(getProgressBarHost(this) as unknown as WarProgressBar, event);

  private readonly pointer = (event: PointerEvent): void =>
    this.feature<typeof Interaction>('interaction')?.pointer(getProgressBarHost(this) as unknown as WarProgressBar, event);

  private renderTrack() { return renderTrack(getProgressBarHost(this)); }

  private get accessibleName(): string { return accessibleName(getProgressBarHost(this)); }

  override render() { return render(getProgressBarHost(this)); }
}
