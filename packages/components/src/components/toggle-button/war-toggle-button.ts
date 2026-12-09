import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { textOfIds } from './toggle-button-a11y.js';
import {
  formatToggleCount,
  isWarUITestMode,
  pickToggleLocale,
  toggleConfigValue,
  toggleStateName,
} from './toggle-button-intl.js';
import { WarElement } from '../../base/war-element.js';
import {
  WAR_APPEARANCES,
  WAR_SHAPES,
  WAR_SIZES,
  WAR_TONES,
  enumOr,
  toneStyles,
} from '../../base/variants.js';
import {
  TOGGLE_ALIGNS,
  TOGGLE_COLORS,
  TOGGLE_THEMES,
  TOGGLE_VARIANTS,
  inheritedDensity,
  pickOne,
  visualStyles,
} from './toggle-button-visual.js';

/** Where a pressed-state change came from. */
export type WarToggleSource = 'pointer' | 'keyboard' | 'programmatic';

/** `detail` of `war-input` and `war-change`. */
export interface WarToggleChangeDetail {
  pressed: boolean;
  previousPressed: boolean;
  value: string;
  source: WarToggleSource;
  /** `mouse`, `touch` or `pen` for pointer activations. */
  pointerType?: string;
}

/** One entry of the optional transition history. */
export interface WarToggleHistoryEntry {
  pressed: boolean;
  previousPressed: boolean;
  source: WarToggleSource;
  timestamp: number;
}

/** Maximum number of transitions kept while `track-history` is on. */
export const WAR_TOGGLE_HISTORY_LIMIT = 100;

/** Boolean attribute where `"false"` means false (so `pressed="false"` works). */
const booleanFalseAware = {
  fromAttribute: (value: string | null) => value !== null && value !== 'false',
  toAttribute: (value: unknown) => (value ? '' : null),
};

/**
 * Two-state button that exposes `aria-pressed`.
 *
 * Uncontrolled by default: the first state comes from `default-pressed` and
 * user activation flips it. Assigning `pressed` (attribute or property) makes
 * it controlled: user activation only requests the change through
 * `war-input` / `war-change` and the host decides by updating `pressed`;
 * assigning `undefined` to the property returns to uncontrolled mode.
 *
 * Events: user activation (pointer or keyboard) fires cancelable `war-input`
 * and then cancelable `war-change` before the state commits. Programmatic
 * changes (`setPressed`, `toggle`, `press`, `unpress`, `reset`, form reset)
 * fire only a non-cancelable `war-change` with `source: 'programmatic'`
 * after the state changed, and never `war-input`. Writing the `pressed`
 * property or attribute is silent.
 *
 * @tag war-toggle-button
 * @attr {boolean} pressed - Controlled pressed state (`pressed="false"` is false).
 * @attr {boolean} default-pressed - Initial state of an uncontrolled button.
 * @attr {string} pressed-value - Value while pressed (default `true`).
 * @attr {string} unpressed-value - Value while unpressed (default `false`).
 * @attr {string} name - Form field name.
 * @attr {boolean} submit-when-unpressed - Submit `unpressed-value` while unpressed.
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {boolean} read-only - Stay focusable, show the state, block user toggling.
 * @attr {boolean} track-history - Record transitions in a bounded buffer.
 * @attr {string} label - Explicit accessible name.
 * @attr {WarTone} tone - Semantic colour role. Invalid values are ignored.
 * @attr {WarAppearance} appearance - Fill treatment of the pressed state. Invalid values are ignored.
 * @attr {WarSize} size - Size (`xs | sm | md | lg | xl`, invalid falls back to `md`).
 * @attr {WarShape} shape - Corner treatment. Invalid values are ignored.
 * @slot - Visible label or icon.
 * @slot start - Leading content.
 * @slot end - Trailing content.
 * @slot icon - Icon shown in both states.
 * @slot pressed-icon - Icon shown only while pressed.
 * @slot unpressed-icon - Icon shown only while unpressed.
 * @slot suffix - Trailing content after the label.
 * @attr {string} theme - `auto | light | dark | high-contrast`.
 * @attr {string} variant - `outlined | filled | ghost | soft`.
 * @attr {string} color - `default | primary | success | warning | danger`.
 * @attr {string} align - `center | start | space-between`.
 * @attr {boolean} full-width - Stretch to the container width.
 * @csspart button - Alias of `base`, the native button.
 * @csspart icon - Icon glyph.
 * @csspart badge - Badge.
 * @fires {CustomEvent<{pressed: boolean; previousPressed: boolean; value: string; source: 'pointer' | 'keyboard' | 'programmatic'}>} war-input - Cancelable, on user activation, before the change.
 * @fires {CustomEvent<{pressed: boolean; previousPressed: boolean; value: string; source: 'pointer' | 'keyboard' | 'programmatic'}>} war-change - Cancelable on user activation, otherwise after a programmatic change.
 * @csspart base - Native button.
 * @csspart label - Label wrapper.
 * @csspart start - Leading content wrapper.
 * @csspart end - Trailing content wrapper.
 * @cssprop --war-toggle-button-background - Pressed background.
 * @cssprop --war-toggle-button-foreground - Pressed foreground.
 * @cssprop --war-toggle-button-border - Border colour.
 */
export class WarToggleButton extends WarElement {
  static readonly formAssociated = true;
  static override properties = {
    pressed: { converter: booleanFalseAware, reflect: true, noAccessor: true },
    defaultPressed: {
      attribute: 'default-pressed',
      converter: booleanFalseAware,
    },
    pressedValue: { attribute: 'pressed-value' },
    unpressedValue: { attribute: 'unpressed-value' },
    value: { noAccessor: true },
    name: { reflect: true },
    submitWhenUnpressed: {
      attribute: 'submit-when-unpressed',
      type: Boolean,
    },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'read-only', reflect: true },
    trackHistory: { type: Boolean, attribute: 'track-history' },
    label: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    size: { reflect: true },
    shape: { reflect: true },
    animated: {
      reflect: true,
      converter: {
        fromAttribute: (v: string | null) => v !== 'false',
        toAttribute: (v: unknown) => (v ? null : 'false'),
      },
    },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    ignoreModifiers: { type: Boolean, attribute: 'ignore-modifiers' },
    density: { reflect: true },
    labelledBy: { attribute: 'labelled-by' },
    describedBy: { attribute: 'described-by' },
    announceChanges: {
      attribute: 'announce-changes',
      converter: {
        fromAttribute: (v: string | null) => v !== 'false',
        toAttribute: (v: unknown) => (v ? null : 'false'),
      },
    },
    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      reflect: true,
      converter: {
        fromAttribute: (v: string | null) => v !== 'false',
        toAttribute: (v: unknown) => (v ? null : 'false'),
      },
    },
    liveText: { state: true },
    pressedLabel: { attribute: 'pressed-label' },
    unpressedLabel: { attribute: 'unpressed-label' },
    icon: { reflect: true },
    pressedIcon: { attribute: 'pressed-icon' },
    unpressedIcon: { attribute: 'unpressed-icon' },
    badge: { reflect: true },
    badgeVariant: { attribute: 'badge-variant', reflect: true },
    loading: { type: Boolean, reflect: true },
    shortcut: { reflect: true },
    tooltip: { reflect: true },
    indicator: { reflect: true },
    wrapLabel: { type: Boolean, attribute: 'wrap-label', reflect: true },
    locale: { reflect: true },
    i18n: { attribute: false },
    theme: { reflect: true },
    variant: { reflect: true },
    color: { reflect: true },
    align: { reflect: true },
    fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
    slotText: { state: true },
    disabledByForm: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        --war-toggle-button-fill: var(--war-color-primary);
        --war-toggle-button-text: var(--war-color-on-primary);
        --war-toggle-button-stroke: var(--war-color-primary);
      }
      [part~='base'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-togg-gap, var(--war-space-xs));
        min-block-size: var(--war-togg-height, var(--war-control-block-size));
        padding-inline: var(
          --war-togg-padding-inline,
          var(--war-control-padding-inline)
        );
        border: var(--war-border-width) solid
          var(
            --war-togg-border-color,
            var(--war-toggle-button-border, var(--war-toggle-button-stroke))
          );
        border-radius: var(
          --war-togg-radius,
          var(--war-toggle-button-radius, var(--war-radius-md))
        );
        inline-size: var(--war-toggle-button-inline-size, auto);
        background: var(--war-togg-bg, var(--war-color-surface));
        color: var(--war-togg-color, var(--war-toggle-button-stroke));
        font: inherit;
        font-family: var(
          --war-togg-font-family,
          system-ui,
          -apple-system,
          'Segoe UI',
          'Noto Sans',
          'Noto Sans Arabic',
          'Noto Sans Hebrew',
          'Noto Sans CJK SC',
          'Noto Sans Devanagari',
          sans-serif
        );
        font-weight: var(
          --war-togg-font-weight,
          var(--war-font-weight-semibold)
        );
        cursor: pointer;
      }
      [part~='base'][aria-pressed='true'] {
        background: var(
          --war-togg-pressed-bg,
          var(--war-toggle-button-background, var(--war-toggle-button-fill))
        );
        color: var(
          --war-togg-pressed-color,
          var(--war-toggle-button-foreground, var(--war-toggle-button-text))
        );
      }
      [part~='base'][aria-readonly='true'] {
        cursor: default;
      }
      [part~='base'][aria-disabled='true'] {
        background-color: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='start'],
      [part='end'] {
        display: contents;
      }
      :host([size='xs']) [part~='base'],
      :host([size='sm']) [part~='base'] {
        font-size: var(--war-font-size-sm);
      }
      :host([size='lg']) [part~='base'],
      :host([size='xl']) [part~='base'] {
        font-size: var(--war-font-size-lg);
        min-block-size: calc(
          var(--war-control-block-size) + var(--war-space-sm)
        );
      }
      :host([shape='square']) [part~='base'] {
        border-radius: 0;
      }
      :host([shape='pill']) [part~='base'] {
        border-radius: 999px;
      }
      :host([shape='circle']) [part~='base'] {
        border-radius: 50%;
        aspect-ratio: 1;
        padding-inline: var(--war-space-xs);
      }
      [part='label'] {
        unicode-bidi: isolate;
        line-height: var(--war-togg-line-height, 1.4);
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      :host([wrap-label]) [part='label'] {
        white-space: normal;
        overflow-wrap: anywhere;
        text-align: center;
      }
      :host {
        max-inline-size: 100%;
      }
      [part='icon'],
      [part='indicator'],
      [part='shortcut'] {
        flex: none;
      }
      [part='shortcut'] {
        opacity: 0.7;
        font-size: 0.8em;
        font-family: var(--war-font-family-mono, monospace);
      }
      [part='badge'] {
        flex: none;
        min-inline-size: 1.4em;
        padding-inline: 0.4em;
        border-radius: 999px;
        text-align: center;
        font-size: 0.8em;
        background: var(
          --war-color-surface-variant,
          color-mix(in srgb, currentColor 20%, transparent)
        );
        color: inherit;
      }
      [part='badge'][data-variant='accent'] {
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
      }
      [part='badge'][data-variant='subtle'] {
        background: transparent;
        border: 1px solid currentColor;
      }
      [part='spinner'] {
        flex: none;
        inline-size: 1em;
        block-size: 1em;
        border: 2px solid currentColor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: war-tb-spin 0.8s linear infinite;
      }
      @keyframes war-tb-spin {
        to {
          transform: rotate(360deg);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='spinner'] {
          animation: none;
        }
      }
      [part~='base'] {
        transition:
          background-color var(--_td, 150ms),
          border-color var(--_td, 150ms),
          color var(--_td, 150ms),
          box-shadow var(--_td, 150ms);
        user-select: none;
        -webkit-user-select: none;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        line-height: 1;
      }
      [part~='base']:hover:not([aria-disabled='true']) {
        box-shadow: inset 0 0 0 999px
          color-mix(in srgb, currentColor 10%, transparent);
      }
      [part~='base']:active:not([aria-disabled='true']) {
        box-shadow: inset 0 0 0 999px
          color-mix(in srgb, currentColor 20%, transparent);
      }
      :host([density='compact']) [part~='base'] {
        padding-inline: var(--war-space-sm);
        min-block-size: calc(
          var(--war-control-block-size) - var(--war-space-xs)
        );
      }
      :host([density='spacious']) [part~='base'] {
        padding-inline: calc(
          var(--war-control-padding-inline) + var(--war-space-sm)
        );
      }
      :host {
        vertical-align: middle;
      }
      [part='icon'],
      [part='badge'],
      [part='indicator'],
      [part='shortcut'],
      [part='spinner'] {
        display: inline-flex;
        align-items: center;
        align-self: center;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([respect-reduced-motion='false'])) [part~='base'] {
          transition: none;
        }
      }
      [part~='base']:focus-visible {
        outline: var(
            --war-togg-focus-ring-width,
            var(--war-focus-ring-width, 2px)
          )
          solid
          var(
            --war-togg-focus-ring-color,
            var(--war-color-focus-ring, currentColor)
          );
        outline-offset: 2px;
      }
      [part~='base']:focus:not(:focus-visible) {
        outline: none;
      }
      .sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @media (pointer: coarse) {
        [part~='base'] {
          min-inline-size: 2.75rem;
          min-block-size: 2.75rem;
        }
      }
      @media (forced-colors: active) {
        [part~='base'] {
          border: 2px solid ButtonText;
          background: ButtonFace;
          color: ButtonText;
          forced-color-adjust: none;
        }
        [part~='base']:hover:not([aria-disabled='true']) {
          border-color: Highlight;
        }
        [part~='base'][aria-pressed='true'] {
          background: Highlight;
          color: HighlightText;
          border-style: double;
          border-width: 4px;
        }
        [part~='base'][aria-disabled='true'] {
          color: GrayText;
          border-color: GrayText;
          border-style: dashed;
        }
        [part~='base']:focus-visible {
          outline: 3px solid Highlight;
          outline-offset: 3px;
        }
      }
      [part='indicator'][data-kind='dot']::before {
        content: '';
        display: inline-block;
        inline-size: 0.5em;
        block-size: 0.5em;
        border-radius: 50%;
        background: currentColor;
      }
      [part='indicator'][data-kind='check']::before {
        content: '\\2713';
      }
      ${toneStyles('toggle-button')}
      ${visualStyles()}
    `,
  ];

  declare defaultPressed: boolean;
  declare pressedValue: string | undefined;
  declare unpressedValue: string | undefined;
  declare name: string;
  declare submitWhenUnpressed: boolean;
  declare pressedLabel: string | undefined;
  declare unpressedLabel: string | undefined;
  declare icon: string | undefined;
  declare pressedIcon: string | undefined;
  declare unpressedIcon: string | undefined;
  declare badge: string | undefined;
  declare badgeVariant: string | undefined;
  declare loading: boolean;
  declare shortcut: string | undefined;
  declare tooltip: string | undefined;
  declare indicator: string | undefined;
  declare wrapLabel: boolean;
  declare private slotText: string;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare trackHistory: boolean;
  declare label: string;
  declare tone:
    | 'primary'
    | 'neutral'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | undefined;
  declare appearance: 'filled' | 'outlined' | 'soft' | undefined;
  declare size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  declare shape: 'circle' | 'rounded' | 'square' | 'pill' | undefined;
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast' | undefined;
  declare variant: 'outlined' | 'filled' | 'ghost' | 'soft' | undefined;
  declare color:
    'default' | 'primary' | 'success' | 'warning' | 'danger' | undefined;
  declare align: 'center' | 'start' | 'space-between' | undefined;
  declare fullWidth: boolean;
  declare animated: boolean;
  declare transitionDuration: number;
  declare ignoreModifiers: boolean;
  declare density: 'compact' | 'spacious' | undefined;
  declare labelledBy: string | undefined;
  declare describedBy: string | undefined;
  /** BCP 47 language of the spoken strings and number formatting; empty uses `lang` and `<war-ui-config>`. */
  declare locale: string | undefined;
  /** Partial overrides of the spoken state names. */
  declare i18n: { pressed?: string; notPressed?: string } | undefined;
  declare announceChanges: boolean;
  declare respectReducedMotion: boolean;
  declare private liveText: string;
  private readonly localizer = new LocalizeController(this);
  private announced: boolean | undefined;
  private warned = false;
  private pointerType: string | undefined;
  private refocus = false;
  declare private disabledByForm: boolean;

  private pressedState = false;
  private controlled = false;
  private writing = false;
  private initialized = false;
  private interacted = false;
  private keyActivation = false;
  private isDirty = false;
  private isTouched = false;
  private history: WarToggleHistoryEntry[] = [];
  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  constructor() {
    super();
    this.defaultPressed = false;
    this.slotText = '';
    this.loading = false;
    this.wrapLabel = false;
    this.animated = true;
    this.announceChanges = true;
    this.respectReducedMotion = true;
    this.liveText = '';
    this.transitionDuration = 150;
    this.ignoreModifiers = false;
    this.name = '';
    this.submitWhenUnpressed = false;
    this.disabled = false;
    this.readOnly = false;
    this.trackHistory = false;
    this.label = '';
    this.size = 'md';
    this.disabledByForm = false;
  }

  /** Locale in effect: `locale`, then `<war-ui-config>` / `WarUIConfig`, then `lang`, then `en`. */
  get effectiveLocale(): string {
    return pickToggleLocale(
      this.locale,
      toggleConfigValue(this, 'locale'),
      this.localizer.locale,
    );
  }

  /** Current pressed state. Assigning it makes the button controlled; `undefined` makes it uncontrolled again. */
  get pressed(): boolean {
    return this.pressedState;
  }

  set pressed(next: boolean | undefined) {
    const previous = this.pressedState;
    if (next === undefined || next === null) {
      if (!this.writing) this.controlled = false;
      return;
    }
    if (!this.writing) this.controlled = true;
    this.pressedState = Boolean(next);
    this.requestUpdate('pressed', previous);
  }

  /** Resolved form/event value: `pressedValue` while pressed, `unpressedValue` otherwise. */
  get value(): string {
    return this.valueFor(this.pressedState);
  }

  /** Alias that sets `pressedValue` (so `value="yes"` works like a native button). */
  set value(next: string | undefined) {
    this.pressedValue = next ?? undefined;
  }

  /** True after a user toggle until `reset()` or `markAsPristine()`. */
  get dirty(): boolean {
    return this.isDirty;
  }

  /** True after the button lost focus or `markAsTouched()` was called. */
  get touched(): boolean {
    return this.isTouched;
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? this.closest('form');
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabledByForm = disabled;
  }

  formResetCallback(): void {
    this.reset();
  }

  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part~=base]')?.click();
  }

  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('[part~=base]')?.focus(options);
  }

  override blur(): void {
    this.renderRoot.querySelector<HTMLElement>('[part~=base]')?.blur();
  }

  isPressed(): boolean {
    return this.pressedState;
  }

  /** Sets the state programmatically (not blocked by `readOnly`/`disabled`). Fires `war-change` only when it changes. */
  setPressed(next: boolean): boolean {
    this.commit(Boolean(next), 'programmatic');
    return this.pressedState;
  }

  /** Flips the state; no-op while `disabled` or `read-only`. */
  toggle(): boolean {
    return this.guarded(!this.pressedState);
  }

  /** Presses the button; no-op while `disabled` or `read-only`. */
  press(): boolean {
    return this.guarded(true);
  }

  /** Releases the button; no-op while `disabled` or `read-only`. */
  unpress(): boolean {
    return this.guarded(false);
  }

  /** Restores `defaultPressed` (or `targetPressed`) and clears dirty/touched. */
  reset(targetPressed?: boolean): void {
    this.commit(targetPressed ?? this.defaultPressed, 'programmatic');
    this.isDirty = false;
    this.isTouched = false;
    this.interacted = false;
    this.syncFlags();
  }

  markAsTouched(): void {
    this.isTouched = true;
    this.syncFlags();
  }

  markAsPristine(): void {
    this.isDirty = false;
    this.syncFlags();
  }

  getToggleHistory(): WarToggleHistoryEntry[] {
    return this.history.map((entry) => ({ ...entry }));
  }

  clearToggleHistory(): void {
    this.history = [];
  }

  private valueFor(pressed: boolean): string {
    return pressed
      ? (this.pressedValue ?? 'true')
      : (this.unpressedValue ?? 'false');
  }

  private get hardDisabled(): boolean {
    return this.disabled || this.disabledByForm;
  }

  private guarded(next: boolean): boolean {
    if (!this.hardDisabled && !this.readOnly) this.commit(next, 'programmatic');
    return this.pressedState;
  }

  private write(next: boolean): void {
    this.writing = true;
    try {
      this.pressed = next;
    } finally {
      this.writing = false;
    }
    this.setAttribute('data-war-pressed', String(next));
  }

  private record(previous: boolean, source: WarToggleSource): void {
    if (!this.trackHistory) return;
    this.history.push({
      pressed: this.pressedState,
      previousPressed: previous,
      source,
      timestamp: Date.now(),
    });
    if (this.history.length > WAR_TOGGLE_HISTORY_LIMIT) this.history.shift();
  }

  /** Programmatic commit: apply, record, then notify. */
  private commit(next: boolean, source: WarToggleSource): void {
    const previous = this.pressedState;
    if (next === previous) return;
    this.write(next);
    this.interacted = true;
    this.record(previous, source);
    this.emit<WarToggleChangeDetail>('change', {
      pressed: next,
      previousPressed: previous,
      value: this.valueFor(next),
      source,
    });
  }

  private syncFlags(): void {
    this.setAttribute('data-war-pressed', String(this.pressedState));
    this.toggleAttribute('data-war-disabled', this.hardDisabled);
    this.toggleAttribute('data-war-readonly', this.readOnly);
    this.setAttribute('data-war-variant', this.variant ?? 'outlined');
    this.setAttribute('data-war-size', this.size);
    this.toggleAttribute('data-dirty', this.isDirty);
    this.toggleAttribute('data-touched', this.isTouched);
  }

  private syncForm(): void {
    if (!this.internals?.setFormValue) return;
    const submit =
      !this.hardDisabled && (this.pressedState || this.submitWhenUnpressed);
    this.internals.setFormValue(submit ? this.value : null);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    const focused = this.renderRoot.querySelector('[part~=base]');
    try {
      this.refocus = !!focused && this.shadowRoot?.activeElement === focused;
    } catch {
      this.refocus = false;
    }
    if (!this.initialized) {
      this.initialized = true;
      if (!this.controlled) this.write(this.defaultPressed);
    } else if (
      changed.has('defaultPressed') &&
      !this.controlled &&
      !this.interacted
    ) {
      this.write(this.defaultPressed);
    }
    if (changed.has('size')) this.size = enumOr(this.size, WAR_SIZES, 'md');
    if (changed.has('tone') && this.tone !== undefined)
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    if (changed.has('appearance') && this.appearance !== undefined)
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    if (changed.has('theme') && this.theme !== undefined)
      this.theme = pickOne(this.theme, TOGGLE_THEMES, undefined);
    if (changed.has('variant') && this.variant !== undefined)
      this.variant = pickOne(this.variant, TOGGLE_VARIANTS, undefined);
    if (changed.has('color') && this.color !== undefined)
      this.color = pickOne(this.color, TOGGLE_COLORS, undefined);
    if (changed.has('align') && this.align !== undefined)
      this.align = pickOne(this.align, TOGGLE_ALIGNS, undefined);
    const density = this.density ?? inheritedDensity(this);
    if (density) this.setAttribute('data-density', density);
    else this.removeAttribute('data-density');
    if (changed.has('shape') && this.shape !== undefined)
      this.shape = enumOr(this.shape, WAR_SHAPES, undefined);
  }

  protected override updated(): void {
    this.syncFlags();
    this.syncForm();
    this.announceState();
    this.warnUnlabelled();
    const base = this.renderRoot.querySelector<HTMLElement>('[part~=base]');
    if (this.refocus && base && this.shadowRoot?.activeElement !== base)
      base.focus({ preventScroll: true });
    this.refocus = false;
  }

  /** Speaks the new state politely: the custom pressed/unpressed label, or "pressed" / "not pressed". */
  private announceState(): void {
    const now = this.pressedState;
    if (this.announced === undefined) {
      this.announced = now;
      return;
    }
    if (now === this.announced) return;
    this.announced = now;
    if (!this.announceChanges) return;
    this.liveText =
      (now ? this.pressedLabel : this.unpressedLabel)?.trim() ||
      toggleStateName(this.effectiveLocale, now, this.i18n);
  }

  /** Development warning for a toggle that has no accessible name at all. */
  private warnUnlabelled(): void {
    if (this.warned) return;
    const named =
      this.label.trim() ||
      this.slotText ||
      this.pressedLabel ||
      this.unpressedLabel ||
      this.labelledBy ||
      this.getAttribute('aria-label') ||
      this.getAttribute('aria-labelledby');
    if (named) return;
    this.warned = true;
    devWarn(
      'war-toggle-button',
      'has no visible text, label, aria-label or labelled-by: screen readers cannot name it.',
    );
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    this.pointerType = event.pointerType || undefined;
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if ((event.key === 'Enter' || event.key === ' ') && event.repeat) {
      event.preventDefault();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') this.keyActivation = true;
  };

  private readonly handleBlur = (): void => {
    this.keyActivation = false;
    this.isTouched = true;
    this.syncFlags();
  };

  private readonly handleClick = (event: MouseEvent): void => {
    const keyboard = this.keyActivation || event.detail === 0;
    this.keyActivation = false;
    if (this.hardDisabled || this.readOnly || this.loading) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (
      this.ignoreModifiers &&
      (event.ctrlKey || event.metaKey || event.altKey)
    ) {
      event.preventDefault();
      return;
    }
    const previous = this.pressedState;
    const next = !previous;
    const pointerType = keyboard ? undefined : this.pointerType;
    const detail: WarToggleChangeDetail = {
      ...(pointerType ? { pointerType } : {}),
      pressed: next,
      previousPressed: previous,
      value: this.valueFor(next),
      source: keyboard ? 'keyboard' : 'pointer',
    };
    if (!this.emit('input', detail, { cancelable: true })) {
      event.preventDefault();
      return;
    }
    if (!this.emit('change', detail, { cancelable: true })) {
      event.preventDefault();
      return;
    }
    // An exclusive group owns the selection, as it already does when releasing the others.
    if (!this.controlled || this.closest('war-toggle-group[exclusive]'))
      this.write(next);
    if (this.pressedState !== previous) {
      this.interacted = true;
      this.isDirty = true;
      this.record(previous, detail.source);
      this.syncFlags();
    }
  };

  protected override firstUpdated(): void {
    const own = Array.from(this.childNodes)
      .filter((n) => !(n instanceof Element && n.hasAttribute('slot')))
      .map((n) => n.textContent ?? '')
      .join('')
      .trim();
    if (own && own !== this.slotText) this.slotText = own;
  }

  private readonly onSlot = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    this.slotText = slot
      .assignedNodes({ flatten: true })
      .map((n) => n.textContent ?? '')
      .join('')
      .trim();
  };

  override render() {
    const on = this.pressedState;
    const text =
      (on ? this.pressedLabel : this.unpressedLabel) ||
      this.label.trim() ||
      this.slotText ||
      '';
    const glyph = (on ? this.pressedIcon : this.unpressedIcon) || this.icon;
    const badge = formatToggleCount(this.badge, this.effectiveLocale);
    const kind =
      this.indicator === 'check' || this.indicator === 'dot'
        ? this.indicator
        : undefined;
    const variant = ['accent', 'subtle'].includes(String(this.badgeVariant))
      ? String(this.badgeVariant)
      : 'default';
    const describedText = textOfIds(this, this.describedBy);
    const hasVisible = !!(this.pressedLabel || this.unpressedLabel);
    return html`<button
        part="base button"
        type="button"
        ?disabled=${this.hardDisabled}
        aria-pressed=${String(on)}
        aria-busy=${ifDefined(this.loading ? 'true' : undefined)}
        aria-disabled=${ifDefined(this.hardDisabled ? 'true' : undefined)}
        aria-readonly=${ifDefined(this.readOnly ? 'true' : undefined)}
        aria-label=${ifDefined(textOfIds(this, this.labelledBy) || this.getAttribute('aria-label') || (hasVisible ? text : this.label.trim() || text) || undefined)}
        aria-describedby=${ifDefined(describedText ? 'desc' : undefined)}
        aria-keyshortcuts=${ifDefined(this.shortcut || undefined)}
        title=${ifDefined(this.tooltip || (this.shortcut ? `${text} (${this.shortcut})` : undefined))}
        @click=${this.handleClick}
        @keydown=${this.handleKeydown}
        @pointerdown=${this.handlePointerDown}
        data-pressed=${String(on)}
        style=${`--_td:${this.animated && !isWarUITestMode() ? Math.max(0, Number(this.transitionDuration) || 0) : 0}ms`}
        @blur=${this.handleBlur}
      >
        ${this.loading ? html`<span part="spinner" aria-hidden="true"></span>` : nothing}
        ${kind && on ? html`<span part="indicator" data-kind=${kind} aria-hidden="true"></span>` : nothing}
        <span part="start"
          ><slot name="start"></slot><slot name="prefix"></slot
        ></span>
        ${glyph ? html`<span part="icon" aria-hidden="true">${glyph}</span>` : nothing}
        <span part="slotted-icon"
          ><slot name="icon"></slot
          >${on ? html`<slot name="pressed-icon"></slot>` : html`<slot name="unpressed-icon"></slot>`}</span
        >
        <span part="label" dir="auto"
          >${hasVisible ? text : nothing}<slot
            ?hidden=${hasVisible}
            @slotchange=${this.onSlot}
          ></slot
        ></span>
        ${badge ? html`<span part="badge" data-variant=${variant}>${badge}</span>` : nothing}
        ${this.shortcut ? html`<span part="shortcut" aria-hidden="true">${this.shortcut}</span>` : nothing}
        <span part="end"
          ><slot name="end"></slot><slot name="suffix"></slot
        ></span></button
      >${describedText ? html`<span id="desc" class="sr">${describedText}</span>` : nothing}<span
        part="live"
        class="sr"
        role="status"
        aria-live="polite"
        >${this.liveText}</span
      >`;
  }
}

defineWarElement('toggle-button', WarToggleButton);

/** Registers the toggle button under another tag name; idempotent. */
export function registerWarToggleButton(tagName: string): void {
  if (typeof customElements === 'undefined' || customElements.get(tagName))
    return;
  customElements.define(tagName, class extends WarToggleButton {});
}
