import {
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { devWarn, isDevMode, WarUITestMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import {
  WAR_APPEARANCES,
  WAR_TONES,
  clamp,
  enumOr,
  toneStyles,
  type WarAppearance,
  type WarSize,
  type WarTone,
} from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import {
  BUILTIN_BUTTON_INTENTS,
  closestOption,
  deriveIntentPalette,
  evaluateGradientContrast,
  getRegisteredIntent,
  intentRegistryChanges,
  parseButtonColor,
  registerIntent,
  type ButtonContrastMode,
  type WarButtonContrastWarning,
} from './button-colors.js';
import { renderButtonStartGraphic } from './button-icons.js';
import { buttonStyles } from './button-styles.js';

const BUTTON_SIZES = ['sm', 'md', 'lg'] as const satisfies readonly WarSize[];
const LOADING_LABELS = ['keep', 'hide', 'replace'] as const;
const VISUAL_VARIANTS = [
  'solid',
  'tonal',
  'outlined',
  'ghost',
  'link',
  'elevated',
  'gradient',
] as const;
const LEGACY_VARIANTS = ['primary', 'secondary', 'tertiary', 'danger'] as const;
const ALL_VARIANTS = [...VISUAL_VARIANTS, ...LEGACY_VARIANTS] as const;
const CONTRAST_MODES = ['auto', 'enforce', 'off'] as const;
const LINK_UNDERLINES = ['always', 'hover', 'none'] as const;
const ELEMENT_TAGS = ['button', 'a'] as const;
const BUTTON_THEMES = ['auto', 'light', 'dark', 'high-contrast'] as const;
const COLOR_SCHEMES = ['light', 'dark', 'system'] as const;
const FORCED_STATES = ['rest', 'hover', 'active', 'focus', 'disabled'] as const;

export type WarButtonVisualVariant = (typeof VISUAL_VARIANTS)[number];
export type WarButtonVariant = (typeof ALL_VARIANTS)[number];
export type WarButtonIntent =
  | (typeof BUILTIN_BUTTON_INTENTS)[number]
  | 'custom'
  | (string & {});
export type WarButtonSize = (typeof BUTTON_SIZES)[number];
export type WarButtonType = WarButton['type'];
export type WarButtonUnderline = (typeof LINK_UNDERLINES)[number];
export type WarButtonContrastMode = ButtonContrastMode;
export type WarButtonTheme = (typeof BUTTON_THEMES)[number];
export type WarButtonColorScheme = (typeof COLOR_SCHEMES)[number];
export type WarButtonForcedState = (typeof FORCED_STATES)[number];

export interface WarButtonDevWarning {
  readonly code: string;
  readonly message: string;
  readonly prop: string;
  readonly value: string;
  readonly suggestion: string;
}

function isValidBuiltinIntent(
  value: string,
): value is (typeof BUILTIN_BUTTON_INTENTS)[number] {
  return (BUILTIN_BUTTON_INTENTS as readonly string[]).includes(value);
}

function resolveAncestorTheme(host: HTMLElement): 'light' | 'dark' | undefined {
  let node: HTMLElement | null = host.parentElement;
  while (node) {
    const warTheme = node.getAttribute('data-war-theme');
    if (warTheme === 'dark' || warTheme === 'light') return warTheme;
    const dataTheme = node.getAttribute('data-theme');
    if (dataTheme === 'dark' || dataTheme === 'light') return dataTheme;
    if (node.classList.contains('dark')) return 'dark';
    node = node.parentElement;
  }
  return undefined;
}

function resolveAncestorInverse(host: HTMLElement): boolean {
  let node: Element | null = host.parentElement;
  while (node) {
    if (node instanceof HTMLElement) {
      const dataInv = node.getAttribute('data-war-inverse');
      if (dataInv !== null) return dataInv !== 'false';
      const dataSurf = node.getAttribute('data-war-surface');
      if (dataSurf === 'inverse') return true;
      if (dataSurf === 'default') return false;
      if (node.tagName === 'WAR-CARD' && node.hasAttribute('inverse')) {
        return node.getAttribute('inverse') !== 'false';
      }
    }
    if (node.parentElement) {
      node = node.parentElement;
    } else {
      const root = node.getRootNode();
      node = root instanceof ShadowRoot ? root.host : null;
    }
  }
  return false;
}

/**
 * Themed native button or link supporting visual variants, semantic intents,
 * custom contrast-safe colors, inverse surfaces, elevation, gradients, and toggle states.
 * @tag war-button
 * @attr {string} variant - Visual variant (`solid | tonal | outlined | ghost | link | elevated | gradient`, plus legacy `primary | secondary | tertiary | danger`). Defaults to `solid`.
 * @attr {string} intent - Semantic intent (`primary | secondary | neutral | success | warning | danger | info | custom`, or a registered intent name). Defaults to `primary`.
 * @attr {string} custom-color - Base hex/rgb/hsl color used when `intent="custom"`.
 * @attr {string} label-color - Optional label color override for custom/gradient buttons.
 * @attr {string} contrast-mode - Label contrast handling (`auto | enforce | off`). Defaults to `auto`.
 * @attr {boolean} inverse - Renders on-dark surface tokens; inherits from `[data-war-inverse]` / `[data-war-surface="inverse"]` ancestors when omitted.
 * @attr {boolean} dashed - Dashed add-action styling on `outlined` and `ghost` variants.
 * @attr {boolean} block - Alias of `full-width`; expands button to fill container width.
 * @attr {boolean} cta - High-emphasis call-to-action sizing and weight (ignored on `link` variant).
 * @attr {boolean} attention - Subtle finite attention animation when `cta` is set (disabled under `prefers-reduced-motion`).
 * @attr {number} elevation - Elevation shadow level (`0..3`, default `1`) for `variant="elevated"`.
 * @attr {string} gradient-from - Custom gradient start color for `variant="gradient"`.
 * @attr {string} gradient-to - Custom gradient end color for `variant="gradient"`.
 * @attr {number} gradient-angle - Gradient angle in degrees (default `135`) for `variant="gradient"`.
 * @attr {string} underline - Underline behavior for `variant="link"` (`always | hover | none`). Defaults to `always`.
 * @attr {string} as - Force rendered element tag (`button | a`).
 * @attr {boolean} focusable-when-disabled - Alias of `soft-disabled`: keep in tab order with `aria-disabled="true"`.
 * @attr {boolean} intent-icon - Render the default decorative icon for built-in intents when no start slot or `start-icon` is present.
 * @attr {string} start-icon - Named icon (`primary | secondary | neutral | success | warning | danger | info | plus | check | error | close | arrow-right`) or glyph.
 * @attr {string} theme - Theme override (`auto | light | dark | high-contrast`).
 * @attr {string} color-scheme - Color scheme adaptation (`light | dark | system`).
 * @attr {boolean} forced-colors - Emulate Windows forced-colors mode.
 * @attr {string} forced-state - Force interaction visual state (`rest | hover | active | focus | disabled`).
 * @attr {WarButtonSize} size - Size of the control (`sm | md | lg`, subset of the shared size scale; invalid values fall back to `md`).
 * @attr {WarTone} tone - Legacy semantic colour role; maps to `intent` when `intent` is omitted.
 * @attr {WarAppearance} appearance - Legacy fill treatment (`filled | outlined | soft`); maps to `variant` when `variant` is omitted.
 * @attr {boolean} full-width - Fill the available inline space.
 * @attr {boolean} icon-only - Display the default slot as an icon.
 * @attr {string} label - Explicit accessible name.
 * @attr {boolean} loading - Pending state blocks activation.
 * @attr {string} label-while-loading - What happens to the label while `loading`: `keep` (default), `hide` (visually hidden, still the accessible name) or `replace` (shows `loading-text`).
 * @attr {string} loading-text - Replacement label used by `label-while-loading="replace"`.
 * @attr {boolean} preserve-width - Keeps the button's width while `loading` (default true); `preserve-width="false"` lets it resize. A long label is clipped with an ellipsis instead of growing the button.
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {boolean} soft-disabled - Remain focusable but block activation.
 * @attr {string} href - Render a link instead of a button.
 * @attr {string} target - Link target context.
 * @attr {string} rel - Link relationship.
 * @attr {string} download - Suggested download name.
 * @attr {WarButtonType} type - Native form action.
 * @attr {string} form - ID of the associated form.
 * @attr {string} name - Submitter name.
 * @attr {string} value - Submitter value.
 * @attr {boolean} pressed - Toggle state: `true` or `false` exposes `aria-pressed`; omitted keeps a plain button.
 * @attr {string} description - Extra accessible description of the button (`aria-description`). Not applied in link mode.
 * @slot - Visible label or icon.
 * @slot start - Leading content.
 * @slot end - Trailing content.
 * @fires {CustomEvent<{type:string}>} war-click - Cancelable event before activation.
 * @fires {CustomEvent<{pressed:boolean}>} war-button-pressed-change - Fired when a standalone toggle button changes `pressed`.
 * @fires {CustomEvent<{ratio:number;required:number;foreground:string;background:string;variant:string;intent:string}>} war-button-contrast-warning - Fired when custom or gradient label contrast falls below 4.5:1.
 * @fires {CustomEvent<{code:string;message:string;prop:string;value:string;suggestion:string}>} war-button-dev-warning - Fired in development mode for invalid props or conflicting modifiers.
 * @csspart base - Native control.
 * @csspart label - Label wrapper.
 * @csspart start - Leading content wrapper.
 * @csspart end - Trailing content wrapper.
 * @csspart intent-icon - Built-in intent or start icon graphic.
 * @csspart spinner - Loading indicator.
 * @cssprop --war-button-background - Custom background.
 * @cssprop --war-button-foreground - Custom foreground.
 * @cssprop --war-button-border - Custom border color.
 * @cssprop --war-button-border-width - Border width.
 * @cssprop --war-button-radius - Corner radius of the control (set by WarButtonGroup to join buttons).
 * @cssprop --war-button-padding-inline - Inline padding of the button.
 * @cssprop --war-button-padding-block - Block padding of the button.
 * @cssprop --war-button-min-height - Minimum block size.
 * @cssprop --war-button-min-width - Minimum inline size.
 * @cssprop --war-button-gap - Gap between start, label, and end content.
 * @cssprop --war-button-font-family - Font family.
 * @cssprop --war-button-font-size - Font size.
 * @cssprop --war-button-font-weight - Font weight.
 * @cssprop --war-button-shadow - Box shadow override.
 * @cssprop --war-button-hover-opacity - State-layer opacity on hover.
 * @cssprop --war-button-active-opacity - State-layer opacity on active press.
 * @cssprop --war-button-focus-ring-color - Focus-visible outline color.
 * @cssprop --war-button-focus-ring-width - Focus-visible outline width.
 * @cssprop --war-button-focus-ring-offset - Focus-visible outline offset.
 * @cssprop --war-button-gradient-from - Gradient start color.
 * @cssprop --war-button-gradient-to - Gradient end color.
 * @cssprop --war-button-gradient-angle - Gradient angle.
 * @cssprop --war-button-label-min-size - Minimum inline size of the label.
 * @cssprop --war-button-label-overflow - Overflow of the label (for example `hidden` to truncate).
 * @cssprop --war-button-label-text-overflow - Text overflow of the label (for example `ellipsis`).
 * @cssprop --war-button-label-white-space - White space of the label (for example `nowrap`).
 */
export class WarButton extends WarElement {
  static readonly formAssociated = true;
  static development = false;

  /** Registers a named custom intent from a single base color. */
  static registerIntent(name: string, color: string): boolean {
    return registerIntent(name, color);
  }

  static override properties = {
    variant: { reflect: true },
    intent: { reflect: true },
    customColor: { attribute: 'custom-color', reflect: true },
    labelColor: { attribute: 'label-color', reflect: true },
    contrastMode: { attribute: 'contrast-mode', reflect: true },
    inverse: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : value !== 'false',
      },
    },
    dashed: { type: Boolean, reflect: true },
    block: { type: Boolean, reflect: true },
    cta: { type: Boolean, reflect: true },
    attention: { type: Boolean, reflect: true },
    elevation: { type: Number, reflect: true },
    gradientFrom: { attribute: 'gradient-from', reflect: true },
    gradientTo: { attribute: 'gradient-to', reflect: true },
    gradientAngle: { type: Number, attribute: 'gradient-angle', reflect: true },
    underline: { reflect: true },
    as: { reflect: true },
    focusableWhenDisabled: {
      type: Boolean,
      attribute: 'focusable-when-disabled',
      reflect: true,
    },
    intentIcon: { type: Boolean, attribute: 'intent-icon', reflect: true },
    startIcon: { attribute: 'start-icon', reflect: true },
    theme: { reflect: true },
    colorScheme: { attribute: 'color-scheme', reflect: true },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    forcedState: { attribute: 'forced-state', reflect: true },
    size: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
    iconOnly: { type: Boolean, attribute: 'icon-only', reflect: true },
    loading: { type: Boolean, reflect: true },
    labelWhileLoading: { attribute: 'label-while-loading' },
    loadingText: { attribute: 'loading-text' },
    preserveWidth: {
      attribute: 'preserve-width',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    lockedWidth: { state: true },
    disabled: { type: Boolean, reflect: true },
    softDisabled: { type: Boolean, attribute: 'soft-disabled', reflect: true },
    label: { reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rel: { reflect: true },
    download: { reflect: true },
    type: { reflect: true },
    name: { reflect: true },
    value: { reflect: true },
    pressed: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : value !== 'false',
      },
    },
    description: { reflect: true },
    disabledByForm: { state: true },
    hasStartSlot: { state: true },
    inheritedInverse: { state: true },
    prefersDarkScheme: { state: true },
    prefersReducedMotion: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    toneStyles('button'),
    buttonStyles,
  ];

  declare variant:
    | 'solid'
    | 'tonal'
    | 'outlined'
    | 'ghost'
    | 'link'
    | 'elevated'
    | 'gradient'
    | 'primary'
    | 'secondary'
    | 'tertiary'
    | 'danger'
    | undefined;
  declare intent: string | undefined;
  declare customColor: string | undefined;
  declare labelColor: string | undefined;
  declare contrastMode: 'auto' | 'enforce' | 'off';
  declare inverse: boolean | undefined;
  declare dashed: boolean;
  declare block: boolean;
  declare cta: boolean;
  declare attention: boolean;
  declare elevation: number;
  declare gradientFrom: string | undefined;
  declare gradientTo: string | undefined;
  declare gradientAngle: number;
  declare underline: 'always' | 'hover' | 'none';
  declare as: 'button' | 'a' | undefined;
  declare focusableWhenDisabled: boolean;
  declare intentIcon: boolean;
  declare startIcon: string | undefined;
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast' | undefined;
  declare colorScheme: 'light' | 'dark' | 'system' | undefined;
  declare forcedColors: boolean;
  declare forcedState: 'rest' | 'hover' | 'active' | 'focus' | 'disabled' | undefined;
  declare size: 'sm' | 'md' | 'lg';
  declare tone: WarTone | undefined;
  declare appearance: WarAppearance | undefined;
  declare fullWidth: boolean;
  declare iconOnly: boolean;
  declare label: string;
  declare loading: boolean;
  declare labelWhileLoading: string | undefined;
  declare loadingText: string | undefined;
  declare preserveWidth: boolean;
  declare private lockedWidth: number | undefined;
  declare disabled: boolean;
  declare softDisabled: boolean;
  declare href: string | undefined;
  declare target: string | undefined;
  declare rel: string | undefined;
  declare download: string | undefined;
  declare type: 'button' | 'submit' | 'reset';
  declare name: string;
  declare value: string;
  declare pressed: boolean | undefined;
  declare description: string | undefined;
  declare private disabledByForm: boolean;
  declare private hasStartSlot: boolean;
  declare private inheritedInverse: boolean;
  declare private prefersDarkScheme: boolean;
  declare private prefersReducedMotion: boolean;

  onPressedChange?: (pressed: boolean) => void;
  onContrastWarning?: (warning: WarButtonContrastWarning) => void;
  onDevWarning?: (warning: WarButtonDevWarning) => void;

  private ownsThemeAttr = false;
  private ancestorObserver?: MutationObserver;
  private darkMediaQuery?: MediaQueryList;
  private motionMediaQuery?: MediaQueryList;
  private lastContrastSignature = '';
  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  constructor() {
    super();
    this.size = 'md';
    this.contrastMode = 'auto';
    this.dashed = false;
    this.block = false;
    this.cta = false;
    this.attention = false;
    this.elevation = 1;
    this.gradientAngle = 135;
    this.underline = 'always';
    this.focusableWhenDisabled = false;
    this.intentIcon = false;
    this.forcedColors = false;
    this.fullWidth = false;
    this.iconOnly = false;
    this.label = '';
    this.loading = false;
    this.preserveWidth = true;
    this.disabled = false;
    this.softDisabled = false;
    this.type = 'button';
    this.name = '';
    this.value = '';
    this.disabledByForm = false;
    this.hasStartSlot = false;
    this.inheritedInverse = false;
    this.prefersDarkScheme = false;
    this.prefersReducedMotion = false;
  }

  /** Resolved visual variant after legacy mapping, appearance fallback, and validation. */
  get resolvedVariant(): WarButtonVisualVariant {
    if (this.variant !== undefined) {
      if ((VISUAL_VARIANTS as readonly string[]).includes(this.variant)) {
        return this.variant as WarButtonVisualVariant;
      }
      if (this.variant === 'tertiary') {
        return this.appearance === 'soft' ? 'tonal' : 'outlined';
      }
      if (
        this.variant === 'primary' ||
        this.variant === 'secondary' ||
        this.variant === 'danger'
      ) {
        if (this.appearance === 'outlined') return 'outlined';
        if (this.appearance === 'soft') return 'tonal';
        return 'solid';
      }
    }
    if (this.appearance === 'outlined') return 'outlined';
    if (this.appearance === 'soft') return 'tonal';
    return 'solid';
  }

  /** Resolved semantic intent after custom registration, legacy tone/variant mapping, and fallback. */
  get resolvedIntent(): string {
    if (this.intent !== undefined) {
      if (isValidBuiltinIntent(this.intent)) return this.intent;
      if (getRegisteredIntent(this.intent) !== undefined) return this.intent;
      if (this.intent === 'custom') {
        return parseButtonColor(this.customColor) ? 'custom' : 'neutral';
      }
      return 'primary';
    }
    if (this.tone !== undefined && isValidBuiltinIntent(this.tone)) {
      return this.tone;
    }
    if (this.variant === 'secondary') return 'secondary';
    if (this.variant === 'danger') return 'danger';
    return 'primary';
  }

  get form(): HTMLFormElement | null {
    if (this.internals) return this.internals.form;
    const id = this.getAttribute('form');
    const owner = id
      ? this.ownerDocument.getElementById(id)
      : this.closest('form');
    return owner instanceof HTMLFormElement ? owner : null;
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabledByForm = disabled;
  }

  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.click();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    intentRegistryChanges.addEventListener('change', this.onIntentRegistered);
    this.syncEnvironmentListeners();
    this.inheritedInverse = resolveAncestorInverse(this);
    this.syncHostTheme();
  }

  override disconnectedCallback(): void {
    intentRegistryChanges.removeEventListener('change', this.onIntentRegistered);
    this.ancestorObserver?.disconnect();
    this.ancestorObserver = undefined;
    this.darkMediaQuery?.removeEventListener?.('change', this.onColorSchemeMedia);
    this.darkMediaQuery = undefined;
    this.motionMediaQuery?.removeEventListener?.('change', this.onMotionMedia);
    this.motionMediaQuery = undefined;
    super.disconnectedCallback();
  }

  private readonly onIntentRegistered = (): void => {
    this.requestUpdate();
  };

  private readonly onColorSchemeMedia = (event: MediaQueryListEvent): void => {
    this.prefersDarkScheme = event.matches;
    this.syncHostTheme();
  };

  private readonly onMotionMedia = (event: MediaQueryListEvent): void => {
    this.prefersReducedMotion = event.matches;
    this.syncHostTheme();
  };

  private syncEnvironmentListeners(): void {
    const view = this.ownerDocument.defaultView;
    if (view?.matchMedia) {
      this.darkMediaQuery = view.matchMedia('(prefers-color-scheme: dark)');
      this.prefersDarkScheme = Boolean(this.darkMediaQuery?.matches);
      this.darkMediaQuery?.addEventListener?.('change', this.onColorSchemeMedia);

      this.motionMediaQuery = view.matchMedia('(prefers-reduced-motion: reduce)');
      this.prefersReducedMotion = Boolean(this.motionMediaQuery?.matches);
      this.motionMediaQuery?.addEventListener?.('change', this.onMotionMedia);
    }

    if (typeof MutationObserver !== 'undefined') {
      this.ancestorObserver = new MutationObserver(() => {
        const nextInverse = resolveAncestorInverse(this);
        if (nextInverse !== this.inheritedInverse) {
          this.inheritedInverse = nextInverse;
        }
        this.syncHostTheme();
      });
      let node: HTMLElement | null = this.parentElement;
      while (node) {
        this.ancestorObserver.observe(node, {
          attributes: true,
          attributeFilter: [
            'data-war-inverse',
            'data-war-surface',
            'inverse',
            'data-war-theme',
            'data-theme',
            'class',
          ],
        });
        node = node.parentElement;
      }
    }
  }

  private get effectiveDark(): boolean {
    if (this.theme === 'dark') return true;
    if (this.theme === 'light' || this.theme === 'high-contrast') return false;
    if (this.colorScheme === 'dark') return true;
    if (this.colorScheme === 'light') return false;
    const ancestor = resolveAncestorTheme(this);
    if (ancestor === 'dark') return true;
    if (ancestor === 'light') return false;
    return this.prefersDarkScheme;
  }

  private syncHostTheme(): void {
    const theme = enumOr(this.theme, BUTTON_THEMES, 'auto');
    const scheme = enumOr(this.colorScheme, COLOR_SCHEMES, 'system');
    let explicit: 'light' | 'dark' | 'high-contrast' | undefined;
    if (theme !== 'auto') {
      explicit = theme;
    } else if (scheme !== 'system') {
      explicit = scheme;
    } else {
      explicit = resolveAncestorTheme(this);
    }

    if (explicit) {
      if (this.getAttribute('data-war-theme') !== explicit) {
        this.setAttribute('data-war-theme', explicit);
      }
      this.ownsThemeAttr = true;
    } else if (this.ownsThemeAttr) {
      this.removeAttribute('data-war-theme');
      this.ownsThemeAttr = false;
    }

    const resolvedScheme = this.effectiveDark ? 'dark' : 'light';
    if (this.getAttribute('data-resolved-scheme') !== resolvedScheme) {
      this.setAttribute('data-resolved-scheme', resolvedScheme);
    }

    if (this.prefersReducedMotion || WarUITestMode.instantTransitions) {
      this.setAttribute('data-reduced-motion', '');
    } else {
      this.removeAttribute('data-reduced-motion');
    }
  }

  private emitDevWarning(warning: WarButtonDevWarning): void {
    if (!(WarButton.development || isDevMode())) return;
    devWarn('war-button', warning.message, true);
    this.onDevWarning?.(warning);
    this.emit('button-dev-warning', warning);
  }

  private emitContrastWarning(
    warning: WarButtonContrastWarning,
    mode: ButtonContrastMode,
  ): void {
    const signature = `${warning.variant}:${warning.intent}:${warning.foreground}:${warning.background}:${warning.ratio}:${mode}`;
    if (signature === this.lastContrastSignature) return;
    this.lastContrastSignature = signature;
    if (mode === 'off') {
      if (WarButton.development || isDevMode()) {
        devWarn(
          'war-button',
          `contrast ratio ${warning.ratio}:1 is below ${warning.required}:1 for ${warning.tokens.join(', ')}.`,
          true,
        );
        this.onContrastWarning?.(warning);
        this.emit('button-contrast-warning', warning);
      }
      return;
    }
    devWarn(
      'war-button',
      `contrast ratio ${warning.ratio}:1 is below ${warning.required}:1 for ${warning.tokens.join(', ')}.`,
      WarButton.development || isDevMode(),
    );
    this.onContrastWarning?.(warning);
    this.emit('button-contrast-warning', warning);
  }

  private get loadingMode(): 'keep' | 'hide' | 'replace' {
    return this.loading
      ? enumOr(this.labelWhileLoading, LOADING_LABELS, 'keep')
      : 'keep';
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('loading') || changed.has('preserveWidth')) {
      if (!this.loading || !this.preserveWidth) this.lockedWidth = undefined;
      else if (this.lockedWidth === undefined && this.hasUpdated) {
        const width = this.renderRoot
          .querySelector('[part=base]')
          ?.getBoundingClientRect().width;
        if (width) this.lockedWidth = width;
      }
    }

    if (changed.has('size')) this.size = enumOr(this.size, BUTTON_SIZES, 'md');
    if (changed.has('tone') && this.tone !== undefined) {
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    }
    if (changed.has('appearance') && this.appearance !== undefined) {
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    }
    if (changed.has('contrastMode')) {
      this.contrastMode = enumOr(this.contrastMode, CONTRAST_MODES, 'auto');
    }
    if (changed.has('underline')) {
      this.underline = enumOr(this.underline, LINK_UNDERLINES, 'always');
    }
    if (changed.has('as') && this.as !== undefined) {
      this.as = enumOr(this.as, ELEMENT_TAGS, undefined);
    }
    if (changed.has('forcedState') && this.forcedState !== undefined) {
      this.forcedState = enumOr(this.forcedState, FORCED_STATES, undefined);
    }
    if (changed.has('elevation')) {
      this.elevation = Math.round(clamp(this.elevation, 0, 3, 1));
    }
    if (changed.has('gradientAngle')) {
      this.gradientAngle = clamp(this.gradientAngle, -360, 360, 135);
    }

    if (changed.has('variant') && this.variant !== undefined) {
      const raw = String(this.variant);
      if (!(ALL_VARIANTS as readonly string[]).includes(raw)) {
        const suggestion = closestOption(raw, ALL_VARIANTS) ?? 'solid';
        this.emitDevWarning({
          code: 'invalid-variant',
          prop: 'variant',
          value: raw,
          suggestion,
          message: `unknown variant "${raw}", falling back to "solid". Did you mean "${suggestion}"?`,
        });
      }
    }

    if (changed.has('intent') && this.intent !== undefined) {
      const raw = String(this.intent);
      const valid =
        isValidBuiltinIntent(raw) ||
        raw === 'custom' ||
        getRegisteredIntent(raw) !== undefined;
      if (!valid) {
        const suggestion = closestOption(raw, BUILTIN_BUTTON_INTENTS) ?? 'primary';
        this.emitDevWarning({
          code: 'invalid-intent',
          prop: 'intent',
          value: raw,
          suggestion,
          message: `unknown intent "${raw}", falling back to "primary". Did you mean "${suggestion}"?`,
        });
      }
    }

    if (
      (changed.has('intent') || changed.has('customColor')) &&
      this.intent === 'custom' &&
      !parseButtonColor(this.customColor)
    ) {
      this.emitDevWarning({
        code: 'missing-custom-color',
        prop: 'customColor',
        value: String(this.customColor ?? ''),
        suggestion: 'neutral',
        message:
          'intent="custom" requires a valid custom-color; falling back to "neutral".',
      });
    }

    const variant = this.resolvedVariant;
    if ((changed.has('dashed') || changed.has('variant') || changed.has('appearance')) && this.dashed && variant === 'solid') {
      this.emitDevWarning({
        code: 'dashed-with-solid',
        prop: 'dashed',
        value: 'solid',
        suggestion: 'outlined',
        message:
          'dashed cannot be combined with variant="solid" and will be ignored; use variant="outlined" or "ghost".',
      });
    }

    if ((changed.has('cta') || changed.has('variant') || changed.has('appearance')) && this.cta && variant === 'link') {
      this.emitDevWarning({
        code: 'cta-with-link',
        prop: 'cta',
        value: 'link',
        suggestion: 'solid',
        message:
          'cta cannot be combined with variant="link" and will be ignored; use variant="solid" or "gradient".',
      });
    }

    if (changed.has('gradientFrom') && this.gradientFrom && !parseButtonColor(this.gradientFrom)) {
      this.emitDevWarning({
        code: 'invalid-gradient-from',
        prop: 'gradientFrom',
        value: this.gradientFrom,
        suggestion: '',
        message: `invalid gradient-from color "${this.gradientFrom}", falling back to the intent default.`,
      });
    }

    if (changed.has('gradientTo') && this.gradientTo && !parseButtonColor(this.gradientTo)) {
      this.emitDevWarning({
        code: 'invalid-gradient-to',
        prop: 'gradientTo',
        value: this.gradientTo,
        suggestion: '',
        message: `invalid gradient-to color "${this.gradientTo}", falling back to the intent default.`,
      });
    }

    if (changed.has('theme') || changed.has('colorScheme')) {
      this.syncHostTheme();
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (
      this.iconOnly &&
      !this.label.trim() &&
      (changed.has('iconOnly') || changed.has('label'))
    ) {
      devWarn(
        'war-button',
        'requires a label when icon-only is set.',
        WarButton.development || isDevMode(),
      );
    }

    if (
      this.cta &&
      this.resolvedVariant !== 'link' &&
      this.isConnected &&
      !this.hardDisabled &&
      (changed.has('cta') || changed.has('variant') || changed.has('disabled'))
    ) {
      const activeCtas = Array.from(
        this.ownerDocument.querySelectorAll('war-button[cta]'),
      ).filter((el) => !el.hasAttribute('disabled'));
      if (activeCtas.length > 1) {
        this.emitDevWarning({
          code: 'multiple-cta',
          prop: 'cta',
          value: String(activeCtas.length),
          suggestion: 'single primary cta',
          message:
            'multiple active cta buttons detected on the same page; keep a single primary call-to-action.',
        });
      }
    }
  }

  private get hardDisabled(): boolean {
    return this.disabled || this.disabledByForm;
  }

  private get isSoftDisabled(): boolean {
    return this.softDisabled || this.focusableWhenDisabled;
  }

  private get blocked(): boolean {
    return (
      this.hardDisabled ||
      this.isSoftDisabled ||
      this.loading ||
      this.forcedState === 'disabled'
    );
  }

  private get effectiveInverse(): boolean {
    return this.inverse !== undefined ? this.inverse : this.inheritedInverse;
  }

  private readonly onStartSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const hasContent = slot
      .assignedNodes({ flatten: false })
      .some(
        (node) =>
          node.nodeType === Node.ELEMENT_NODE ||
          (node.nodeType === Node.TEXT_NODE && (node.textContent?.trim() ?? '') !== ''),
      );
    if (hasContent !== this.hasStartSlot) {
      this.hasStartSlot = hasContent;
    }
  };

  private readonly handleLinkKeydown = (event: KeyboardEvent): void => {
    if (this.href === undefined && event.key === 'Enter' && !this.blocked) {
      event.preventDefault();
      this.click();
    }
  };

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.blocked) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (!this.emit('click', { type: this.type }, { cancelable: true })) {
      event.preventDefault();
      return;
    }
    if (
      this.pressed !== undefined &&
      !this.hasAttribute('data-war-group-pressed') &&
      !this.closest('war-button-group')
    ) {
      const next = !this.pressed;
      this.pressed = next;
      this.onPressedChange?.(next);
      this.emit('button-pressed-change', { pressed: next });
    }
    if (this.href !== undefined || this.as === 'a') return;
    const form = this.form;
    if (!form) return;
    if (this.type === 'reset') form.reset();
    if (this.type !== 'submit') return;

    const submitter = this.ownerDocument.createElement('button');
    submitter.hidden = true;
    submitter.type = 'submit';
    submitter.name = this.name;
    submitter.value = this.value;
    form.append(submitter);
    try {
      form.requestSubmit(submitter);
    } finally {
      submitter.remove();
    }
  };

  override render() {
    const mode = this.loadingMode;
    const replaced = mode === 'replace' && (this.loadingText ?? '') !== '';
    const label =
      this.label.trim() ||
      (mode === 'hide' ? this.textContent?.trim() : '') ||
      undefined;
    const locked = this.lockedWidth;
    const variant = this.resolvedVariant;
    const intent = this.resolvedIntent;
    const inverse = this.effectiveInverse;
    const isDashed =
      this.dashed && (variant === 'outlined' || variant === 'ghost');
    const isCta = this.cta && variant !== 'link';
    const isAttention = isCta && this.attention;

    const customStyles: Record<string, string | undefined> = {};
    if (locked) {
      customStyles['inline-size'] = `${locked}px`;
    }

    const registeredColor = getRegisteredIntent(intent);
    const activeCustomColor =
      intent === 'custom'
        ? this.customColor
        : registeredColor;
    const isCustomIntent = Boolean(
      activeCustomColor && parseButtonColor(activeCustomColor),
    );

    const contrastMode = this.contrastMode ?? 'auto';
    const palette =
      isCustomIntent && activeCustomColor
        ? deriveIntentPalette(activeCustomColor, {
            dark: this.effectiveDark,
            inverse,
            labelColor: this.labelColor,
            contrastMode,
            variant,
            intent,
          })
        : undefined;

    if (palette) {
      customStyles['--_custom-base'] = palette.base;
      customStyles['--_custom-on'] = palette.onBase;
      customStyles['--_custom-soft-bg'] = palette.softBg;
      customStyles['--_custom-soft-fg'] = palette.softFg;
      customStyles['--_custom-border'] = palette.border;
      customStyles['--_custom-grad-from'] = palette.gradientFrom;
      customStyles['--_custom-grad-to'] = palette.gradientTo;
      if (palette.contrastWarning && variant !== 'gradient') {
        this.emitContrastWarning(palette.contrastWarning, contrastMode);
      }
    }

    let isGradientFlat = false;
    if (variant === 'gradient') {
      customStyles['--war-button-gradient-angle'] = `${this.gradientAngle}deg`;
      const validFrom = parseButtonColor(this.gradientFrom)
        ? this.gradientFrom!.trim()
        : undefined;
      const validTo = parseButtonColor(this.gradientTo)
        ? this.gradientTo!.trim()
        : undefined;
      if (validFrom) customStyles['--war-button-gradient-from'] = validFrom;
      if (validTo) customStyles['--war-button-gradient-to'] = validTo;

      const evalFrom = validFrom ?? palette?.gradientFrom;
      const evalTo = validTo ?? palette?.gradientTo;
      if (evalFrom && evalTo) {
        isGradientFlat = evalFrom.toLowerCase() === evalTo.toLowerCase();
        const gradCheck = evaluateGradientContrast(evalFrom, evalTo, {
          dark: this.effectiveDark,
          inverse,
          labelColor: this.labelColor,
          contrastMode,
          intent,
        });
        if (gradCheck) {
          customStyles['--_custom-grad-fg'] = gradCheck.labelHex;
          if (gradCheck.warning) {
            this.emitContrastWarning(gradCheck.warning, contrastMode);
          }
        }
      } else if (validFrom && !validTo && palette) {
        const gradCheck = evaluateGradientContrast(
          validFrom,
          palette.gradientTo,
          {
            dark: this.effectiveDark,
            inverse,
            labelColor: this.labelColor,
            contrastMode,
            intent,
          },
        );
        if (gradCheck) {
          customStyles['--_custom-grad-fg'] = gradCheck.labelHex;
          if (gradCheck.warning) {
            this.emitContrastWarning(gradCheck.warning, contrastMode);
          }
        }
      }
    }

    const startGraphic = this.hasStartSlot
      ? nothing
      : renderButtonStartGraphic(this.startIcon, this.intentIcon, intent);

    const contents = html`
      ${this.loading ? html`<span part="spinner" aria-hidden="true"></span>` : nothing}
      <span part="start"
        ><slot name="start" @slotchange=${this.onStartSlotChange}
          >${startGraphic}</slot
        ></span
      >
      <span part="label" ?data-hidden=${mode === 'hide'}
        >${replaced ? this.loadingText : html`<slot></slot>`}</span
      >
      <span part="end"><slot name="end"></slot></span>
    `;

    const renderAsLink =
      this.as === 'a' || (this.as !== 'button' && this.href !== undefined);

    if (renderAsLink) {
      return html`<a
        part="base"
        data-variant=${variant}
        data-intent=${intent}
        ?data-custom-intent=${isCustomIntent}
        ?data-inverse=${inverse}
        ?data-dashed=${isDashed}
        ?data-cta=${isCta}
        ?data-attention=${isAttention}
        ?data-gradient-flat=${isGradientFlat}
        data-elevation=${ifDefined(
          variant === 'elevated' ? String(this.elevation) : undefined,
        )}
        data-underline=${ifDefined(
          variant === 'link' ? this.underline : undefined,
        )}
        data-forced-state=${ifDefined(
          this.forcedState && this.forcedState !== 'rest'
            ? this.forcedState
            : undefined,
        )}
        href=${ifDefined(this.hardDisabled ? undefined : this.href)}
        target=${ifDefined(this.target)}
        rel=${ifDefined(
          this.rel ?? (this.target === '_blank' ? 'noopener' : undefined),
        )}
        download=${ifDefined(this.download)}
        role=${ifDefined(
          this.hardDisabled || this.href === undefined ? 'link' : undefined,
        )}
        tabindex=${ifDefined(
          this.hardDisabled ? -1 : this.href === undefined ? 0 : undefined,
        )}
        aria-busy=${String(this.loading)}
        aria-disabled=${String(this.blocked)}
        aria-label=${ifDefined(label)}
        style=${styleMap(customStyles)}
        ?data-locked=${locked !== undefined}
        @click=${this.handleClick}
        @keydown=${this.handleLinkKeydown}
        >${contents}</a
      >`;
    }

    return html`<button
      part="base"
      type="button"
      data-variant=${variant}
      data-intent=${intent}
      ?data-custom-intent=${isCustomIntent}
      ?data-inverse=${inverse}
      ?data-dashed=${isDashed}
      ?data-cta=${isCta}
      ?data-attention=${isAttention}
      ?data-gradient-flat=${isGradientFlat}
      data-elevation=${ifDefined(
        variant === 'elevated' ? String(this.elevation) : undefined,
      )}
      data-underline=${ifDefined(
        variant === 'link' ? this.underline : undefined,
      )}
      data-forced-state=${ifDefined(
        this.forcedState && this.forcedState !== 'rest'
          ? this.forcedState
          : undefined,
      )}
      ?disabled=${this.hardDisabled}
      aria-busy=${String(this.loading)}
      aria-disabled=${String(this.blocked)}
      aria-pressed=${ifDefined(
        this.pressed === undefined ? undefined : String(this.pressed),
      )}
      aria-description=${ifDefined(this.description?.trim() || undefined)}
      aria-label=${ifDefined(label)}
      style=${styleMap(customStyles)}
      ?data-locked=${locked !== undefined}
      @click=${this.handleClick}
    >
      ${contents}
    </button>`;
  }
}

defineWarElement('button', WarButton);
