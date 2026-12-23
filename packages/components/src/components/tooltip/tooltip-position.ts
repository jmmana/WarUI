/** Stand-in for the positioning engine, which downloads with the panel styles when a tooltip is about to open. */
import { featureModule, loadFeature } from '../../base/features.js';
import type { Bindings } from './tooltip-position-base-state.js';
import type { TooltipPosition as Engine } from './tooltip-position-engine.js';
import type { WarTooltip } from './war-tooltip.js';

/** Forwards positioning calls to the engine and keeps the opening that arrives before it. */
export class TooltipPosition {
  #engine: Engine | undefined;
  #waiting: { bindings: Bindings; enter: boolean } | undefined;
  #pointer: PointerEvent | undefined;

  /** Remembers the tooltip to position. */
  constructor(private readonly host: WarTooltip) {}

  /** The panel on screen, once the engine has positioned one. */
  get panel(): HTMLElement | undefined {
    return this.#engine?.panel;
  }

  /** Downloads the engine and the panel styles on the first sign of use. */
  preload(): Promise<unknown> {
    return loadFeature(this.host, 'surface');
  }

  /** Positions the panel now, or as soon as the engine arrives. */
  start(bindings: Bindings, enter = false): void {
    const engine = this.resolveEngine();
    if (engine) {
      engine.start(bindings, enter);
      return;
    }
    this.#waiting = { bindings, enter };
    void this.preload().then(() => this.applyWaiting());
  }

  /** Runs a task once the panel has been shown. */
  applyWhenStarted(task: () => void): void {
    if (this.#waiting) void this.preload().then(task);
    else task();
  }

  /** Forgets a waiting opening and stops the engine. */
  stop(hide = true, animate = false): void {
    this.#waiting = undefined;
    if (hide) this.#pointer = undefined;
    this.#engine?.stop(hide, animate);
  }

  /** Measures the open panel again. */
  refresh(): void {
    this.#engine?.refresh();
  }

  /** Copies content and provider colours to the panel on screen. */
  syncContent(natural?: HTMLElement): void {
    this.resolveEngine()?.syncContent(natural);
  }

  /** Follows the pointer, keeping the last place seen before the engine arrives. */
  pointer(event: PointerEvent, reset = false): void {
    const engine = this.resolveEngine();
    if (engine) engine.pointer(event, reset);
    else this.#pointer = event;
  }

  /** Forgets the pointer; true when there was one. */
  clearPointer(): boolean {
    if (this.#engine) return this.#engine.clearPointer();
    const had = !!this.#pointer;
    this.#pointer = undefined;
    return had;
  }

  /** The engine, created once its module is there. */
  private resolveEngine(): Engine | undefined {
    const module = featureModule<typeof import('./features/surface.js')>(
      this.host,
      'surface',
    );
    if (!this.#engine && module)
      this.#engine = new module.TooltipPosition(this.host);
    return this.#engine;
  }

  /** Shows the waiting opening; a failed download closes it so the next use retries. */
  private applyWaiting(): void {
    const waiting = this.#waiting;
    this.#waiting = undefined;
    if (!waiting?.bindings.visible()) return;
    const engine = this.resolveEngine();
    if (!engine) {
      waiting.bindings.missing();
      return;
    }
    engine.syncContent(waiting.bindings.natural);
    if (this.#pointer) engine.pointer(this.#pointer, true);
    this.#pointer = undefined;
    engine.start(waiting.bindings, waiting.enter);
  }
}
