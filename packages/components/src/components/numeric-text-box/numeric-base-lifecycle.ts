import type { WarNumericEventMap } from './war-numeric-text-box.js';
import type { PropertyValues } from 'lit';
import type { evaluateExpression } from './numeric-expression.js';
import { Repeater } from './numeric-repeat.js';
import { matches, watchMedia, watchWidth } from './numeric-shared.js';
import { WarElement } from '../../base/war-element.js';
import type { NumericStats } from './numeric-types.js';
import { getNumericTextBoxHost } from './numeric-host.js';
import { willUpdate, featuresReady, loadFeatures, runAsync, now, valueText, reducedMotion, animateTo, suggestionList, firstUpdated, focus, updated } from './numeric-lifecycle.js';
import { describeChanges, changeSummary, describe, watchLink, linkMessage, errors, focusFirstError, effectiveTheme, activeTokens, stateName } from './numeric-tokens.js';
import { destroy, changes } from './numeric-state.js';
import { count } from './numeric-validation.js';
import { limit } from './numeric-formula.js';
import { stepBy } from './numeric-editing.js';
import { hasSuggestions, isRangeBar, spinner, captionText, render } from './numeric-render.js';
import type { WarNumericTextBox } from './war-numeric-text-box.js';

/** Campos privados, ciclo de vida de Lit, listeners, renderizado y temas de `WarNumericTextBox`. */
export class NumericBaseLifecycle extends WarElement {
  private readonly internals: ElementInternals | undefined =
    this.attachInternals?.();

  private initialValue: number | null = null;

  private formDisabled = false;

  private keepDraft = false;

  private timer: ReturnType<typeof setTimeout> | undefined;

  private asyncTimer: ReturnType<typeof setTimeout> | undefined;

  private asyncRun = 0;

  private expression: typeof evaluateExpression | undefined;

  private unlink: (() => void) | undefined;

  private frame = 0;

  private renderStart = 0;

  private perfStats = { renders: 0, last: 0, over: 0 };

  private events: { name: string; detail: unknown }[] = [];

  private stopSize: (() => void) | undefined;

  private paused = false;

  private queued: { value: number | null } | undefined;

  private destroyed = false;

  private errorQueued = '';

  private appliedTokens = new Set<string>();

  private stopMedia: (() => void)[] = [];

  private log: { from: number | null; to: number | null; at: number }[] = [];

  private unformula: (() => void) | undefined;

  private formulaKey = '';

  private unpair: (() => void) | undefined;

  private paired: Element | null = null;

  private counts: NumericStats = {
    changes: 0,
    commits: 0,
    steps: 0,
    pastes: 0,
    undos: 0,
    rejected: 0,
  };

  private linked: Element | null = null;

  private readonly repeater = new Repeater(
    (count) => getNumericTextBoxHost(this).stepBy(count),
    () => getNumericTextBoxHost(this).acceleration,
  );

  private past: (number | null)[] = [];

  private future: (number | null)[] = [];

  override connectedCallback(): void {
    super.connectedCallback();
    const sync = () => {
      getNumericTextBoxHost(this).forcedColors = matches('(forced-colors: active)');
      this.requestUpdate();
    };
    getNumericTextBoxHost(this).stopMedia = [
      watchMedia('(forced-colors: active)', sync),
      watchMedia('(pointer: coarse)', sync),
      watchMedia('(prefers-reduced-motion: reduce)', sync),
    ];
    sync();
    getNumericTextBoxHost(this).destroyed = false;
    this.requestUpdate();
    getNumericTextBoxHost(this).stopSize = watchWidth(this, (width) => {
      getNumericTextBoxHost(this).compact = getNumericTextBoxHost(this).minSize > 0 && width < getNumericTextBoxHost(this).minSize;
    });
  }

  override disconnectedCallback(): void {
    getNumericTextBoxHost(this).destroy();
    clearTimeout(getNumericTextBoxHost(this).timer);
    getNumericTextBoxHost(this).repeater.stop();
    cancelAnimationFrame(getNumericTextBoxHost(this).frame);
    clearTimeout(getNumericTextBoxHost(this).asyncTimer);
    getNumericTextBoxHost(this).unlink?.();
    getNumericTextBoxHost(this).unformula?.();
    getNumericTextBoxHost(this).unpair?.();
    getNumericTextBoxHost(this).formulaKey = '';
    getNumericTextBoxHost(this).paired = null;
    getNumericTextBoxHost(this).linked = null;
    super.disconnectedCallback();
  }

  override addEventListener<K extends keyof WarNumericEventMap>(
    type: K,
    listener: (this: WarNumericTextBox, event: WarNumericEventMap[K]) => void,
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
  }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getNumericTextBoxHost(this), changed); }

  protected override firstUpdated(): void { firstUpdated(getNumericTextBoxHost(this)); }

  protected override updated(): void { updated(getNumericTextBoxHost(this)); }

  override focus(options?: FocusOptions): void { focus(getNumericTextBoxHost(this), options); }

  override render() { return render(getNumericTextBoxHost(this)); }

  private hasSuggestions(): boolean { return hasSuggestions(getNumericTextBoxHost(this)); }

  private isRangeBar(): boolean { return isRangeBar(getNumericTextBoxHost(this)); }

  private spinner(direction: 1 | -1) { return spinner(getNumericTextBoxHost(this), direction); }

  private captionText(): string { return captionText(getNumericTextBoxHost(this)); }

  /** Resolves when the lazily loaded parts the current options need are ready. */
  get featuresReady(): Promise<void> { return featuresReady(getNumericTextBoxHost(this)); }

  private loadFeatures(): Promise<void> { return loadFeatures(getNumericTextBoxHost(this)); }

  private runAsync(): void { runAsync(getNumericTextBoxHost(this)); }

  private now(): number { return now(getNumericTextBoxHost(this)); }

  /** Plain-language summary of the latest changes, newest last. */
  describeChanges(limit = 3): string { return describeChanges(getNumericTextBoxHost(this), limit); }

  get changeSummary(): string { return changeSummary(getNumericTextBoxHost(this)); }

  /** Text description of the current value, for assistive technology and tests. */
  describe(): string { return describe(getNumericTextBoxHost(this)); }

  private valueText(): string | undefined { return valueText(getNumericTextBoxHost(this)); }

  /** True when motion should be skipped, by the motion option or the system setting. */
  get reducedMotion(): boolean { return reducedMotion(getNumericTextBoxHost(this)); }

  private animateTo(from: number | null | undefined, to: number | null): void { animateTo(getNumericTextBoxHost(this), from, to); }

  private watchLink(): void { watchLink(getNumericTextBoxHost(this)); }

  private linkMessage(): string { return linkMessage(getNumericTextBoxHost(this)); }

  /** Every failing check of this field, for form-level summaries. */
  get errors(): { name: string; message: string }[] { return errors(getNumericTextBoxHost(this)); }

  /** Moves focus to this field when it is invalid; returns whether it did. */
  focusFirstError(): boolean { return focusFirstError(getNumericTextBoxHost(this)); }

  private suggestionList(): number[] { return suggestionList(getNumericTextBoxHost(this)); }

  /** Theme in effect: the theme property, else the nearest data-theme ancestor, else auto. */
  get effectiveTheme(): string { return effectiveTheme(getNumericTextBoxHost(this)); }

  /** All tokens in effect: brand-derived first, then the tokens property. */
  get activeTokens(): Record<string, string> { return activeTokens(getNumericTextBoxHost(this)); }

  private get stateName(): string { return stateName(getNumericTextBoxHost(this)); }
}
