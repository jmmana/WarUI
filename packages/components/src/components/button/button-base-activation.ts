import type { PropertyDeclarations } from 'lit';
import { createBooleanOrJsonConverter, defaultTrueConverter } from '../../base/converters.js';
import type { WarAppearance, WarTone } from '../../base/variants.js';
import type { WarButtonBreakpointMap } from './button-layout.js';
import type { WarButtonIgnoredEvent, WarButtonPressEvent, WarButtonVetoEvent } from './button-press.js';
import { ButtonBaseNavigation } from './button-base-navigation.js';
const FULL_WIDTH_CONVERTER = createBooleanOrJsonConverter([], true);


/** The activation properties of the button. */
export class ButtonBaseActivation extends ButtonBaseNavigation {
  declare propagation: 'bubble' | 'stop';
  declare onPressStart?: (event: WarButtonPressEvent) => void;
  declare onPressUp?: (event: WarButtonPressEvent) => void;
  declare onPressEnd?: (event: WarButtonPressEvent) => void;
  declare onPressCancel?: (event: WarButtonPressEvent) => void;
  declare onPressChange?: (pressed: boolean) => void;
  declare onLongPress?: (event: WarButtonPressEvent) => void;
  declare onHoldProgress?: (progress: number) => void;
  declare onHoldConfirm?: () => void;
  declare onHoldCancel?: (progress: number) => void;
  declare onBeforeActivate?: (
    event: WarButtonPressEvent,
  ) => boolean | Promise<boolean> | void;
  declare onActivateIgnored?: (event: WarButtonIgnoredEvent) => void;
  declare onActivateVetoed?: (event: WarButtonVetoEvent) => void;
  declare onConfirmDisarm?: (reason: 'timeout' | 'escape' | 'blur') => void;
  /** Called when an activation promise settles; `error` is set on rejection. */
  declare onSettled?: (error?: unknown) => void;
  /** Applies button behaviour to the single light DOM child. */
  declare asChild: boolean;
  declare hrefLang: string | undefined;
  declare ping: string | undefined;
  declare referrerPolicy: string;
  declare external: 'auto' | 'true' | 'false' | undefined;
  declare newTabIndicator: boolean;
  declare newTabText: string;
  declare currentHref: string | undefined;
  declare activeMatch: 'exact' | 'prefix';
  declare ariaCurrentValue: 'page' | 'step' | 'location' | 'true';
  declare formAction: string | undefined;
  declare formMethod: 'get' | 'post' | 'dialog' | undefined;
  declare formEnctype: string | undefined;
  declare formTarget: string | undefined;
  declare formNoValidate: boolean;
  declare pendingOnSubmit: boolean;
  /** Client-side router hook used for plain primary clicks on links. */
  declare navigate: ((href: string) => void) | undefined;
  /** Receives the rendered element: a callback or `{ current }` object. */
  declare controlRef:
    | ((element: HTMLElement | null) => void)
    | { current: HTMLElement | null }
    | undefined;
  /** Set to false to silence accessible-name warnings. */
  declare a11yWarnings: boolean;
  /** Id of the popup this menu button opens. */
  declare popupId: string | undefined;
  declare onThemeChange?: (theme: {
    mode: 'auto' | 'system' | 'light' | 'dark' | 'high-contrast';
    resolved: 'light' | 'dark' | 'high-contrast';
  }) => void;
  declare tone: WarTone | undefined;
  declare appearance: WarAppearance | undefined;
  declare fullWidth: boolean | WarButtonBreakpointMap<boolean> | undefined;

  static override properties: PropertyDeclarations = {
  tone: { reflect: true },
  appearance: { reflect: true },
  fullWidth: {
      attribute: 'full-width',
      reflect: true,
      converter: FULL_WIDTH_CONVERTER,
    },
  propagation: { attribute: 'propagation' },
  onPressStart: { attribute: false },
  onPressUp: { attribute: false },
  onPressEnd: { attribute: false },
  onPressCancel: { attribute: false },
  onPressChange: { attribute: false },
  onLongPress: { attribute: false },
  onHoldProgress: { attribute: false },
  onHoldConfirm: { attribute: false },
  onHoldCancel: { attribute: false },
  onBeforeActivate: { attribute: false },
  onActivateIgnored: { attribute: false },
  onActivateVetoed: { attribute: false },
  onConfirmDisarm: { attribute: false },
  onSettled: { attribute: false },
  asChild: { type: Boolean, attribute: 'as-child', reflect: true },
  newTabIndicator: {
      type: Boolean,
      attribute: 'new-tab-indicator',
      reflect: true,
    },
  formNoValidate: {
      type: Boolean,
      attribute: 'formnovalidate',
      reflect: true,
    },
  pendingOnSubmit: {
      type: Boolean,
      attribute: 'pending-on-submit',
      reflect: true,
    },
  hrefLang: { attribute: 'hreflang' },
  ping: { attribute: 'ping' },
  referrerPolicy: { attribute: 'referrerpolicy' },
  external: { attribute: 'external' },
  newTabText: { attribute: 'new-tab-text' },
  currentHref: { attribute: 'current-href' },
  activeMatch: { attribute: 'active-match' },
  ariaCurrentValue: { attribute: 'current-value' },
  formAction: { attribute: 'formaction' },
  formMethod: { attribute: 'formmethod' },
  formEnctype: { attribute: 'formenctype' },
  formTarget: { attribute: 'formtarget' },
  navigate: { attribute: false },
  controlRef: { attribute: false },
  a11yWarnings: {
      attribute: 'a11y-warnings',
      converter: defaultTrueConverter,
    },
  popupId: { attribute: 'controls' },
  onThemeChange: { attribute: false },
  };

  constructor() {
    super();
    this.propagation = 'bubble';
    this.asChild = false;
    this.newTabIndicator = false;
    this.newTabText = 'opens in a new tab';
    this.activeMatch = 'exact';
    this.ariaCurrentValue = 'page';
    this.formNoValidate = false;
    this.pendingOnSubmit = false;
    this.a11yWarnings = true;
  }
}
