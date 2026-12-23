import { type WarIconButtonVerbosity } from './icon-button-a11y.js';
import { type IconView } from './icon-button-types.js';
import { type PropertyDeclarations } from 'lit';
import { IconButtonContentPropertiesBase } from './icon-button-base-content-properties.js';

/** Declares the behaviour, state and accessibility properties of the icon button. */
export class IconButtonBehaviourPropertiesBase extends IconButtonContentPropertiesBase {
  static override properties: PropertyDeclarations = {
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

  declare protected pending: boolean;

  declare protected confirming: boolean;

  declare protected feedback: 'success' | 'error' | undefined;

  declare protected menuOpen: boolean;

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

  declare protected liveText: string;

  declare protected tipOpen: boolean;

  declare protected tipDismissed: boolean;

  declare protected view: IconView;

  declare protected hasSlotted: boolean;

  declare protected labelNarrow: boolean;

  declare protected imageFailed: boolean;

  declare protected visible: boolean;

  declare protected disabledByForm: boolean;

  /** Sets the button properties and view state to their defaults. */
  constructor() {
    super();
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
  }
}
