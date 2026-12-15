import { css, LitElement, type CSSResultGroup } from 'lit';
import {
  featureModule,
  loadFeature,
  featuresLoading,
  loadFeatureModule,
  flushFeatures,
  noteFeature,
  noteUnloadedFeatures,
  renderFeature,
  trackFeatureHost,
  type WarFeatures,
} from './features.js';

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

  protected readonly disposables = new Set<() => void>();

  override requestUpdate(
    ...args: Parameters<LitElement['requestUpdate']>
  ): void {
    super.requestUpdate(...args);
    const features = (this.constructor as typeof WarElement).features;
    if (!features) return;
    if (args[0] !== undefined) noteFeature(this, args[0], args[1]);
    else noteUnloadedFeatures(this);
  }

  protected override performUpdate(): void {
    if (!(this.constructor as typeof WarElement).features)
      return super.performUpdate();
    flushFeatures(this);
    super.performUpdate();
    // Properties set before the element was defined are restored in the update.
    flushFeatures(this);
  }

  protected override getUpdateComplete(): Promise<boolean> {
    const done = super.getUpdateComplete();
    if (!(this.constructor as typeof WarElement).features) return done;
    flushFeatures(this);
    // Nothing loading: no extra awaits, so timing matches a plain element.
    // Before the first update, props set pre-upgrade may start loads mid-update.
    return featuresLoading(this) || !this.hasUpdated
      ? this.featuresSettled(done)
      : done;
  }

  /** Waits for the update, then for feature loads and the updates they cause. */
  private async featuresSettled(update: Promise<boolean>): Promise<boolean> {
    let done = await update;
    flushFeatures(this);
    for (let run; (run = featuresLoading(this));) {
      await run;
      done = await super.getUpdateComplete();
    }
    return done;
  }

  /** The loaded module of a feature, or undefined until it has loaded. */
  protected feature<T>(name: string): T | undefined {
    return featureModule<T>(this, name);
  }

  /** Loads a feature now and resolves with its module (undefined if it failed). */
  protected loadFeatureNow<T extends object>(name: string): Promise<T | undefined> {
    return loadFeature<T>(this, name);
  }

  /** Loads a feature on demand and resolves with its module (optional-feature methods are async). */
  protected loadFeatureModule<T>(name: string): Promise<T> {
    return loadFeatureModule<T>(this, name);
  }

  /** Renders a feature's part of the template, or `nothing` until it loads. */
  protected renderFeature(name: string, ...args: unknown[]): unknown {
    return renderFeature(this, name, args);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if ((this.constructor as typeof WarElement).features)
      trackFeatureHost(this, true);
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
    trackFeatureHost(this, false);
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
