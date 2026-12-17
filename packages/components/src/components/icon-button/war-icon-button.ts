import type * as Shortcut from './features/shortcut.js';
import { css, svg, type CSSResultGroup, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import type { WarSize } from '../../base/variants.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { iconButtonMessages, onIconButtonMessages } from './icon-button-i18n.js';
import { DEFAULT_ICON_SET, type WarIconLookup } from './icon-registry.js';
import { safeHref, safeIconUrl, sanitizeSvg } from './icon-sanitizer.js';
import type { WarIconButtonVerbosity } from './icon-button-a11y.js';
import { en as iconButtonEnglish } from '@warlockcode/warui-core/i18n/messages/icon-button';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarIconState, WarIconErrorReason, WarIconButtonErrorDetail, IconView } from './icon-button-types.js';

import { getIconButtonHost } from './icon-button-host.js';
import { ICON_BUTTON_LAYOUT_STYLES } from './icon-button-styles-layout.js';
import { ICON_BUTTON_VARIANTS_STYLES } from './icon-button-styles-variants.js';
import { ICON_BUTTON_OVERLAYS_STYLES } from './icon-button-styles-overlays.js';
import { effectiveLocale, t, badgeText, say, describe, describeChanges, warnWithoutLabel, rtl, mirrored } from './icon-button-locale.js';
import { effectiveSpec, effectiveFilled, refreshIcon, viewOf, spriteHref, fail, syncSlotted, adoptCss, handleIconError, handleImageError } from './icon-button-icon.js';
import { setFact, syncStates, iconState, form, formDisabledCallback, play, prefersReducedMotion, watchWidth, watchVisibility, hardDisabled, nativeBase, storage, saveToggle, restoreToggle, watchResponsive, busy } from './icon-button-state.js';
import { willUpdate, firstUpdated, updated, trackChanges } from './icon-button-lifecycle.js';
import { focus, click, handleClick, cancelConfirm, timer, perform, runAction, failAction, flash } from './icon-button-interaction.js';
import { wireBehaviour, shortcutHost, syncShortcut } from './icon-button-behaviour.js';
import { renderGlyph, renderIcon, renderOverlays, render } from './icon-button-render.js';

export type { WarIconButtonSize, WarIconButtonLabelPosition, WarIconButtonMirror, WarIconButtonAnimation, WarIconButtonType, WarIconState, WarIconErrorReason, WarIconButtonErrorDetail } from './icon-button-types.js';
export { WAR_MIRRORED_ICONS, WAR_ICON_ANIMATIONS, parseIconSize, parseIconColor, safeBackground } from './icon-button-constants.js';

registerMessages('icon-button', 'en', iconButtonEnglish);

export {
  clearWarIconCache,
  registerWarIconSet,
  registerWarIcons,
  unregisterWarIconSet,
  type WarFontIconSet,
  type WarIconSet,
  type WarSpriteIconSet,
  type WarSvgIconSet,
} from './icon-registry.js';

export { safeHref, safeIconUrl, sanitizeSvg } from './icon-sanitizer.js';

/**
 * Icon-only action: a native button (or link) whose accessible name is `label`.
 * @tag war-icon-button
 * @attr {string} icon - Icon: a name (`heart`, or `set:name`), SVG markup (starts with `<`, sanitised) or a URL (`https:`, relative or `data:image/*`).
 * @attr {string} icon-set - Set used for plain names (`default` holds the built-ins). Font and sprite sets are registered with `registerWarIconSet`.
 * @attr {boolean} filled - Prefer the filled pair (`<name>-filled`); falls back to the outlined icon.
 * @attr {boolean} active - Active/selected state: shows `active-icon`, or the filled pair when none is set.
 * @attr {string} active-icon - Icon for the active state (same forms as `icon`).
 * @attr {boolean} toggle - Click toggles `active` and exposes `aria-pressed`.
 * @attr {string} label - Required accessible name (a development warning is printed when missing).
 * @attr {boolean} show-label - Also show the label as text.
 * @attr {string} label-position - `end` (default), `start`, `top` or `bottom` (logical, follows direction).
 * @attr {number} label-min-width-px - Hide the visible label when the viewport is narrower than this many pixels.
 * @attr {string} icon-size - Custom icon size: number or `px` (8-128), `rem`/`em` (0.5-8). Overrides `size` for the icon.
 * @attr {string} color - Icon colour override: safe CSS colour or tone name. Default is `currentColor`.
 * @attr {WarSize} size - `xs | sm | md | lg | xl`; invalid values fall back to `md`.
 * @attr {WarTone} tone - Semantic colour role. Invalid values are ignored.
 * @attr {WarAppearance} appearance - `filled | outlined | soft`. Invalid values are ignored.
 * @attr {WarShape} shape - `circle | rounded | square | pill`; invalid values fall back to `rounded`.
 * @attr {string} mirror - `auto` (flip directional names in RTL), `always` or `never`.
 * @attr {boolean} lazy - Resolve the icon only once the button is visible, showing a placeholder meanwhile.
 * @attr {string} image - Image URL shown instead of an icon (avatar); `label` is its text alternative.
 * @attr {string} animation - `none | spin | bounce | pulse | shake`, played on icon or `active` changes (never under reduced motion).
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {string} href - Render a link (`http(s):`, `mailto:`, `tel:` or relative only).
 * @attr {string} target - Link target context.
 * @attr {string} rel - Link relationship.
 * @attr {string} type - `button | submit | reset`.
 * @attr {string} form - ID of the associated form.
 * @attr {string} name - Submitter name.
 * @attr {string} value - Submitter value.
 * @slot - Custom icon (author-owned DOM, such as an inline `<svg>`); takes precedence over `icon`.
 * @fires {CustomEvent<{type:string}>} war-icon-button-click - Cancelable, before activation.
 * @fires {CustomEvent<{active:boolean}>} war-icon-button-toggle - After `toggle` changes `active`.
 * @fires {CustomEvent<{reason:string,icon:string}>} war-icon-button-error - The fallback icon is shown.
 * @attr {string} theme - `light | dark | auto | high-contrast`; `auto` follows the system.
 * @attr {string} palette - `default | sequential | diverging | categorical` colour scale.
 * @attr {number} font-scale - Multiplier for the label and badge text (0.5-3).
 * @attr {string} locale - Locale for formatting and texts (defaults to `lang`). Changing it fires `war-icon-button-localechange`.
 * @attr {string} numbering-system - Digit system such as `arab`, `deva` or `latn`; values stay plain numbers.
 * @attr {string} badge-format - `decimal | compact | percent | currency | unit` for a numeric badge.
 * @attr {string} currency - ISO currency code for `badge-format="currency"`.
 * @attr {string} unit - Unit for `badge-format="unit"` (for example `kilometer`).
 * @attr {string} bidi - `isolate | plaintext | none` text isolation for the label.
 * @attr {boolean} pseudo-locale - Test mode: lengthens text, mirrors layout and marks untranslated strings.
 * @attr {string} writing-mode - `horizontal-tb | vertical-rl | vertical-lr` for the label.
 * @attr {number} line-height - Label line height multiplier (0.8-4).
 * @fires {CustomEvent<{locale:string,dir:string}>} war-icon-button-localechange - After `locale` changes.
 * @slot tooltip - Custom tooltip content; replaces the `tooltip` text.
 * @slot empty - Shown when the button has neither icon nor label.
 * @csspart base - Native control.
 * @csspart icon - Icon wrapper.
 * @csspart label - Visible label text.
 * @csspart badge - Badge overlay.
 * @csspart tip - Tooltip.
 * @csspart ring - Progress ring.
 * @csspart indicator - Indicator mark.
 * @csspart state - Success or error glyph.
 * @csspart caret - Menu caret.
 * @csspart menu - Menu container.
 * @csspart status - Live status text.
 * @cssprop --war-icon-button-padding - Inner padding (density sets the default).
 * @cssprop --war-icon-button-font-scale - Text scale multiplier.
 * @cssprop --war-icon-button-icon-size - Icon size.
 * @cssprop --war-icon-button-icon-color - Icon colour (also `-hover`, `-active`, `-disabled`).
 * @cssprop --war-icon-button-animation-duration - Animation duration.
 */
export class WarIconButton extends WarElement {
  static readonly formAssociated = true;

  static development = false;

  /** Loaded when one of their properties is set; `icon-button/full` loads all. */
  static override features = defineFeatures({
    shortcut: {
      props: { shortcut: undefined },
      load: () => import('./features/shortcut.js'),
    },
    responsive: {
      props: { responsive: undefined },
      load: () => import('./features/responsive.js'),
    },
  });

  static override properties = {
    icon: { reflect: true },
    iconSet: { attribute: 'icon-set', reflect: true },
    filled: { type: Boolean, reflect: true },
    active: { type: Boolean, reflect: true },
    activeIcon: { attribute: 'active-icon', reflect: true },
    toggle: { type: Boolean, reflect: true },
    label: { reflect: true },
    locale: { reflect: true },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    badgeFormat: { attribute: 'badge-format', reflect: true },
    currency: { reflect: true },
    unit: { reflect: true },
    bidi: { reflect: true },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    lineHeight: { type: Number, attribute: 'line-height', reflect: true },
    theme: { reflect: true },
    palette: { reflect: true },
    fontScale: { type: Number, attribute: 'font-scale', reflect: true },
    showLabel: { type: Boolean, attribute: 'show-label', reflect: true },
    labelPosition: { attribute: 'label-position', reflect: true },
    labelMinWidthPx: { type: Number, attribute: 'label-min-width-px' },
    iconSize: { attribute: 'icon-size', reflect: true },
    color: { reflect: true },
    size: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    shape: { reflect: true },
    mirror: { reflect: true },
    lazy: { type: Boolean, reflect: true },
    image: { reflect: true },
    animation: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rel: { reflect: true },
    type: { reflect: true },
    name: { reflect: true },
    value: { reflect: true },
    badge: { reflect: true },
    progress: { type: Number, reflect: true },
    elevation: { reflect: true },
    background: { reflect: true },
    tooltip: { reflect: true },
    density: { reflect: true },
    indicator: { reflect: true },
    loading: { type: Boolean, reflect: true },
    disabledReason: { attribute: 'disabled-reason', reflect: true },
    focusableDisabled: { type: Boolean, attribute: 'focusable-disabled' },
    confirm: { reflect: true },
    confirmTimeout: { type: Number, attribute: 'confirm-timeout' },
    longPress: { type: Number, attribute: 'long-press' },
    repeat: { type: Number },
    secondary: { type: Boolean },
    feedbackDuration: { type: Number, attribute: 'feedback-duration' },
    debounce: { type: Number },
    throttle: { type: Number },
    shortcut: { reflect: true },
    menu: { type: Boolean, reflect: true },
    controlled: { type: Boolean },
    pending: { state: true },
    confirming: { state: true },
    feedback: { state: true },
    menuOpen: { state: true },
    reveal: { reflect: true },
    anchor: { reflect: true },
    adornment: { type: Boolean, reflect: true },
    persistKey: { attribute: 'persist-key' },
    persistStorage: { attribute: 'persist-storage' },
    responsive: {},
    tabStop: { attribute: 'tab-stop', reflect: true },
    description: { reflect: true },
    textAlt: { attribute: 'text-alt', reflect: true },
    verbosity: { reflect: true },
    focusFallback: { attribute: 'focus-fallback' },
    motion: { reflect: true },
    touchTarget: { type: Boolean, attribute: 'touch-target', reflect: true },
    itemPosition: { type: Number, attribute: 'item-position' },
    itemCount: { type: Number, attribute: 'item-count' },
    liveText: { state: true },
    tipOpen: { state: true },
    tipDismissed: { state: true },
    view: { state: true },
    hasSlotted: { state: true },
    labelNarrow: { state: true },
    imageFailed: { state: true },
    visible: { state: true },
    disabledByForm: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    ICON_BUTTON_LAYOUT_STYLES,
    ICON_BUTTON_VARIANTS_STYLES,
    ICON_BUTTON_OVERLAYS_STYLES,
  ];

  declare icon: string;

  declare iconSet: string;

  declare filled: boolean;

  declare active: boolean;

  declare activeIcon: string;

  declare toggle: boolean;

  declare label: string;

  declare locale: string | undefined;

  declare numberingSystem: string | undefined;

  declare badgeFormat:
    'decimal' | 'compact' | 'percent' | 'currency' | 'unit' | undefined;

  declare currency: string | undefined;

  declare unit: string | undefined;

  declare bidi: 'isolate' | 'plaintext' | 'none' | undefined;

  declare pseudoLocale: boolean;

  declare writingMode:
    'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | undefined;

  declare lineHeight: number | undefined;

  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | undefined;

  declare palette:
    'default' | 'sequential' | 'diverging' | 'categorical' | undefined;

  declare fontScale: number | undefined;

  declare showLabel: boolean;

  declare labelPosition: 'end' | 'start' | 'top' | 'bottom';

  declare labelMinWidthPx: number | undefined;

  declare iconSize: string | undefined;

  declare color: string | undefined;

  declare size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';

  declare tone:
    | 'primary'
    | 'neutral'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | undefined;

  declare appearance: 'filled' | 'outlined' | 'soft' | undefined;

  declare shape: 'circle' | 'rounded' | 'square' | 'pill';

  declare mirror: 'auto' | 'always' | 'never';

  declare lazy: boolean;

  declare image: string | undefined;

  declare animation: 'none' | 'spin' | 'bounce' | 'pulse' | 'shake';

  declare disabled: boolean;

  declare href: string | undefined;

  declare target: string | undefined;

  declare rel: string | undefined;

  declare type: 'button' | 'submit' | 'reset';

  declare name: string;

  declare badge: string | undefined;

  declare progress: number | undefined;

  declare elevation: string | undefined;

  declare background: string | undefined;

  declare tooltip: string | undefined;

  declare density: string | undefined;

  declare indicator: string | undefined;

  declare value: string;

  declare loading: boolean;

  declare disabledReason: string | undefined;

  declare focusableDisabled: boolean;

  declare confirm: string | undefined;

  declare confirmTimeout: number | undefined;

  declare longPress: number | undefined;

  declare repeat: number | undefined;

  declare secondary: boolean;

  declare feedbackDuration: number | undefined;

  declare debounce: number | undefined;

  declare throttle: number | undefined;

  declare shortcut: string | undefined;

  declare menu: boolean;

  declare controlled: boolean;

  declare private pending: boolean;

  declare private confirming: boolean;

  declare private feedback: 'success' | 'error' | undefined;

  declare private menuOpen: boolean;

  declare reveal: string | undefined;

  declare anchor: string | undefined;

  declare adornment: boolean;

  declare persistKey: string | undefined;

  declare persistStorage: 'local' | 'session' | undefined;

  declare responsive: string | undefined;

  declare tabStop: 'auto' | 'none' | undefined;

  declare description: string | undefined;

  declare textAlt: 'visible' | 'sr' | undefined;

  declare verbosity: WarIconButtonVerbosity;

  declare focusFallback: string | undefined;

  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTarget: boolean;

  declare itemPosition: number | undefined;

  declare itemCount: number | undefined;

  declare private liveText: string;

  declare private tipOpen: boolean;

  declare private tipDismissed: boolean;

  private burst: string[] = [];

  private changeLog: string[] = [];

  private hadFocus = false;

  private pendingFocus: FocusOptions | undefined;

  private pendingClick = false;

  /** Handler run after a click; a returned promise puts the button in a busy state and drives success/error feedback. */
  action: (() => unknown) | undefined;

  private lastClick = 0;

  private suppressClick = false;

  private timers: Record<string, ReturnType<typeof setTimeout> | undefined> =
    {};

  private repeatCount = 0;

  declare private view: IconView;

  declare private hasSlotted: boolean;

  declare private labelNarrow: boolean;

  declare private imageFailed: boolean;

  declare private visible: boolean;

  declare private disabledByForm: boolean;

  private readonly localize = new LocalizeController(this, iconButtonMessages);

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private requestKey = '';

  private token = 0;

  private animationRun = 0;

  private pendingError: WarIconButtonErrorDetail | undefined;

  private stopWidth: (() => void) | undefined;

  private stopVisible: (() => void) | undefined;

  private fontSheet: CSSStyleSheet | undefined;

  private missingNode: Element | null | undefined;

  constructor() {
    super();
    this.icon = '';
    this.iconSet = DEFAULT_ICON_SET;
    this.filled = false;
    this.active = false;
    this.activeIcon = '';
    this.toggle = false;
    this.label = '';
    this.showLabel = false;
    this.labelPosition = 'end';
    this.size = 'md';
    this.shape = 'rounded';
    this.mirror = 'auto';
    this.lazy = false;
    this.animation = 'none';
    this.disabled = false;
    this.type = 'button';
    this.name = '';
    this.value = '';
    this.view = { state: 'idle' };
    this.hasSlotted = false;
    this.labelNarrow = false;
    this.imageFailed = false;
    this.visible = false;
    this.disabledByForm = false;
    this.loading = false;
    this.focusableDisabled = false;
    this.secondary = false;
    this.menu = false;
    this.controlled = false;
    this.pending = false;
    this.confirming = false;
    this.menuOpen = false;
    this.adornment = false;
    this.verbosity = 'brief';
    this.motion = 'auto';
    this.touchTarget = false;
    this.liveText = '';
    this.tipOpen = false;
    this.tipDismissed = false;
    this.pseudoLocale = false;
    this.addEventListener('pointerenter', () => this.setFact('hovered', true));
    this.addEventListener('pointerleave', () => this.setFact('hovered', false));
    this.addEventListener('focusin', () => this.setFact('focused', true));
    this.addEventListener('focusout', () => this.setFact('focused', false));
  }

  private stopMessages: (() => void) | undefined;

  /** Locale used for texts and formats. */
  private get effectiveLocale(): string { return effectiveLocale(getIconButtonHost(this)); }

  /** A built-in text in the effective locale (pseudo-localised in test mode). */
  private t(key: string, values?: Record<string, string | number>): string { return t(getIconButtonHost(this), key, values); }

  private get badgeText(): string { return badgeText(getIconButtonHost(this)); }

  private facts = { hovered: false, focused: false };

  private shownStates = '';

  private slotWatch: MutationObserver | undefined;

  private setFact(name: 'hovered' | 'focused', on: boolean): void { setFact(getIconButtonHost(this), name, on); }

  /** Mirrors hovered/selected/focused/disabled/loading/empty to `:state()` and `data-state`. */
  private syncStates(): void { syncStates(getIconButtonHost(this)); }

  /** Read-only icon state. */
  get iconState(): WarIconState { return iconState(getIconButtonHost(this)); }

  get form(): HTMLFormElement | null { return form(getIconButtonHost(this)); }

  formDisabledCallback(disabled: boolean): void { formDisabledCallback(getIconButtonHost(this), disabled); }

  /** Replays the animation preset once. Returns `false` when there is none or motion is reduced. */
  play(): boolean { return play(getIconButtonHost(this)); }

  override connectedCallback(): void {
    super.connectedCallback();
    this.watchWidth();
    this.watchVisibility();
    this.wireBehaviour();
    this.restoreToggle();
    this.watchResponsive();
    this.stopMessages?.();
    this.stopMessages = onIconButtonMessages(() => this.requestUpdate());
    this.slotWatch?.disconnect();
    if (typeof MutationObserver !== 'undefined') {
      this.slotWatch = new MutationObserver(() => this.requestUpdate());
      this.slotWatch.observe(this, { childList: true });
    }
  }

  override disconnectedCallback(): void {
    this.stopMessages?.();
    this.slotWatch?.disconnect();
    this.stopResponsive?.();
    this.stopResponsive = undefined;
    super.disconnectedCallback();
  }

  private prefersReducedMotion(): boolean { return prefersReducedMotion(getIconButtonHost(this)); }

  private watchWidth(): void { watchWidth(getIconButtonHost(this)); }

  private watchVisibility(): void { watchVisibility(getIconButtonHost(this)); }

  protected override willUpdate(changed: PropertyValues<this>): void { willUpdate(getIconButtonHost(this), changed); }

  protected override firstUpdated(): void { firstUpdated(getIconButtonHost(this)); }

  protected override updated(changed: PropertyValues<this>): void { updated(getIconButtonHost(this), changed); }

  /** Records what changed (for `describeChanges`) and announces it in verbose mode, merging bursts into one message. */
  private trackChanges(changed: PropertyValues<this>): void { trackChanges(getIconButtonHost(this), changed); }

  /** Queues a polite message; a burst within 150 ms is spoken once. */
  private say(text: string): void { say(getIconButtonHost(this), text); }

  /** The state of the button as readable text: label, pressed or busy state, reason, position and tooltip. */
  describe(): string { return describe(getIconButtonHost(this)); }

  /** Summary of what changed since the last request, for users who cannot see the transition. */
  describeChanges(): string { return describeChanges(getIconButtonHost(this)); }

  private warnWithoutLabel(): void { warnWithoutLabel(getIconButtonHost(this)); }

  private get effectiveSpec(): string { return effectiveSpec(getIconButtonHost(this)); }

  private get effectiveFilled(): boolean { return effectiveFilled(getIconButtonHost(this)); }

  private refreshIcon(): void { refreshIcon(getIconButtonHost(this)); }

  private viewOf(lookup: WarIconLookup, spec: string): IconView { return viewOf(getIconButtonHost(this), lookup, spec); }

  private spriteHref(href: string, id: string): string | undefined { return spriteHref(getIconButtonHost(this), href, id); }

  private fail(reason: WarIconErrorReason, icon: string): IconView { return fail(getIconButtonHost(this), reason, icon); }

  private syncSlotted(): void { syncSlotted(getIconButtonHost(this)); }

  private get rtl(): boolean { return rtl(getIconButtonHost(this)); }

  private get mirrored(): boolean { return mirrored(getIconButtonHost(this)); }

  private get hardDisabled(): boolean { return hardDisabled(getIconButtonHost(this)); }

  private get nativeBase(): HTMLElement | null { return nativeBase(getIconButtonHost(this)); }

  /** Focuses the inner control; before the first render the call is queued. */
  override focus(options?: FocusOptions): void { focus(getIconButtonHost(this), options); }

  /** Activates the button like a user click (ignored while disabled or busy); queued before the first render. */
  override click(): void { click(getIconButtonHost(this)); }

  private storage(): Storage | undefined { return storage(getIconButtonHost(this)); }

  private saveToggle(active: boolean): void { saveToggle(getIconButtonHost(this), active); }

  private restoreToggle(): void { restoreToggle(getIconButtonHost(this)); }

  private stopResponsive: (() => void) | undefined;

  /** Applies `responsive` rules such as "480:sm,320:hidden" (max viewport width : size or hidden). */
  private watchResponsive(): void { watchResponsive(getIconButtonHost(this)); }

  private get busy(): boolean { return busy(getIconButtonHost(this)); }

  private readonly handleClick = (event: MouseEvent): void => handleClick(getIconButtonHost(this), event);

  private cancelConfirm(): void { cancelConfirm(getIconButtonHost(this)); }

  private timer(name: string, run?: () => void, ms = 0): void { timer(getIconButtonHost(this), name, run, ms); }

  /** Runs the click effects once guards (disabled, busy, throttle, confirm, debounce) have passed. */
  private perform(event?: MouseEvent): void { perform(getIconButtonHost(this), event); }

  private runAction(): void { runAction(getIconButtonHost(this)); }

  private failAction(error: unknown): void { failAction(getIconButtonHost(this), error); }

  /** Shows a check or cross in place of the icon for `feedback-duration` ms (default 1500). */
  flash(kind: 'success' | 'error'): void { flash(getIconButtonHost(this), kind); }

  /** Attaches the host-level listeners for long press, secondary actions, Escape and shortcuts. */
  private wireBehaviour(): void { wireBehaviour(getIconButtonHost(this)); }

  private get shortcutHost(): Shortcut.ShortcutHost { return shortcutHost(getIconButtonHost(this)); }

  /** Claims the shortcut and reports `icon-button-shortcut-conflict` when another button holds it. */
  private syncShortcut(force = false): void { syncShortcut(getIconButtonHost(this), force); }

  private renderGlyph(): unknown { return renderGlyph(getIconButtonHost(this)); }

  private adoptCss(owner: object, css: string | undefined): void { adoptCss(getIconButtonHost(this), owner, css); }

  private readonly handleIconError = (): void => handleIconError(getIconButtonHost(this));

  private readonly handleImageError = (): void => handleImageError(getIconButtonHost(this));

  private renderIcon(): TemplateResult { return renderIcon(getIconButtonHost(this)); }

  private renderOverlays(badge: string, progress: number | undefined,): TemplateResult { return renderOverlays(getIconButtonHost(this), badge, progress); }

  override render() { return render(getIconButtonHost(this)); }
}

defineWarElement('icon-button', WarIconButton);
