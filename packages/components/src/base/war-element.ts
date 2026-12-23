import {
  css,
  LitElement,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { featureHooks } from './feature-hooks.js';
import type { WarFeatures, WarFeatureTriggers } from './features.js';

export abstract class WarElement extends LitElement {
  static override styles: CSSResultGroup = css`
    :host {
      box-sizing: border-box;
      color: var(--war-color-on-surface);
      font-family: var(--war-font-family);
      line-height: var(--war-line-height-normal);
    }
    *,
    *::before,
    *::after {
      box-sizing: inherit;
    }

    :host(:focus-visible),
    :focus-visible {
      outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
        var(--war-focus-ring-color, var(--war-color-focus-ring));
      outline-offset: var(--war-focus-ring-offset, 2px);
    }
  `;

  /**
   * Lazily loaded features: setting one of a feature's properties loads it.
   * See "Core + features" in CONVENTIONS.md.
   */
  static features?: WarFeatures;
  /** Loads the features table of a class whose `features` starts empty. */
  static featureIndex?: () => Promise<{ features: WarFeatures }>;
  /** What loads that index: feature events and context (properties always do). */
  static featureTriggers?: WarFeatureTriggers;

  protected readonly disposables = new Set<() => void>();

  override requestUpdate(
    ...args: Parameters<LitElement['requestUpdate']>
  ): void {
    super.requestUpdate(...args);
    if (!(this.constructor as typeof WarElement).features) return;
    const run = featureHooks.run!;
    if (args[0] !== undefined) run.noteFeature(this, args[0], args[1]);
    else run.noteUnloadedFeatures(this);
  }

  protected override performUpdate(): void {
    if (!(this.constructor as typeof WarElement).features)
      return super.performUpdate();
    const run = featureHooks.run!;
    run.loadChangedFeatures(this);
    super.performUpdate();
    // Properties set before the element was defined are restored in the update.
    run.loadChangedFeatures(this);
  }

  protected override getUpdateComplete(): Promise<boolean> {
    const done = super.getUpdateComplete();
    if (!(this.constructor as typeof WarElement).features) return done;
    const run = featureHooks.run!;
    run.loadChangedFeatures(this);
    // Nothing loading: no extra awaits, so timing matches a plain element.
    // Before the first update, props set pre-upgrade may start loads mid-update.
    return run.featuresLoading(this) || !this.hasUpdated
      ? this.getFeaturesSettled(done)
      : done;
  }

  /**
   * Waits for the update, then for feature loads and the updates they cause. A
   * component whose update starts a load itself returns this from
   * `getUpdateComplete`.
   */
  protected async getFeaturesSettled(update: Promise<boolean>): Promise<boolean> {
    const hooks = featureHooks.run!;
    let done = await update;
    hooks.loadChangedFeatures(this);
    for (let run; (run = hooks.featuresLoading(this));) {
      await run;
      done = await super.getUpdateComplete();
    }
    return done;
  }

  /** Lets loaded feature controllers see the changed properties before rendering. */
  protected override willUpdate(changed: PropertyValues): void {
    if ((this.constructor as typeof WarElement).features)
      featureHooks.run!.updateFeatureControllers(this, changed, false);
  }

  /** Lets loaded feature controllers see the changed properties after rendering. */
  protected override updated(changed: PropertyValues): void {
    if ((this.constructor as typeof WarElement).features)
      featureHooks.run!.updateFeatureControllers(this, changed, true);
  }

  /** The loaded module of a feature, or undefined until it has loaded. */
  protected feature<T>(name: string): T | undefined {
    return featureHooks.run!.featureModule<T>(this, name);
  }

  /** Renders a feature's part of the template, or `nothing` until it loads. */
  protected renderFeature(name: string, ...args: unknown[]): unknown {
    return featureHooks.run!.renderFeature(this, name, args);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if ((this.constructor as typeof WarElement).features)
      featureHooks.run!.syncFeatureHost(this, true);
  }

  /** Adds a listener; listening for a feature's event (`events`) loads that feature. */
  override addEventListener<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (this: HTMLElement, event: HTMLElementEventMap[K]) => unknown,
    options?: boolean | AddEventListenerOptions,
  ): void;
  override addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  override addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void {
    super.addEventListener(type, listener, options);
    if ((this.constructor as typeof WarElement).features)
      featureHooks.run!.loadListenerFeatures(this, type);
  }

  /** Returns the current CSS direction, including the inherited direction. */
  protected get direction(): 'ltr' | 'rtl' {
    // Optional call: a pending update can run after a test environment has
    // removed the DOM globals.
    return this.ownerDocument.defaultView?.getComputedStyle?.(this)
      .direction === 'rtl'
      ? 'rtl'
      : 'ltr';
  }

  /** Dispatches a typed, composed event that bubbles outside the shadow root. */
  protected emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    return this.dispatchEvent(
      new CustomEvent<T>(`war-${name}`, {
        detail,
        bubbles: true,
        composed: true,
        cancelable: options.cancelable ?? false,
      }),
    );
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    featureHooks.run?.syncFeatureHost(this, false);
    const cleanups = [...this.disposables];
    this.disposables.clear();
    const failures: unknown[] = [];
    for (const dispose of cleanups) {
      try {
        dispose();
      } catch (error) {
        failures.push(error);
      }
    }
    if (failures.length)
      throw new AggregateError(failures, 'WarUI cleanup failed');
  }
}
