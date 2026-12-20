import type { PropertyDeclarations } from 'lit';
import { defaultTrueConverter, optionalBooleanConverter } from '../../base/converters.js';
import { ButtonBaseStatus } from './button-base-status.js';


/** The content properties of the button. */
export class ButtonBaseContent extends ButtonBaseStatus {
  declare iconDecorative: boolean;
  declare iconLabel: string | undefined;
  /** Icon font classes, rendered as a light DOM element so page CSS applies. */
  declare iconClass: string | undefined;
  /** SVG sprite reference, for example `/icons.svg#save`. */
  declare iconSprite: string | undefined;
  declare iconGap: string | undefined;
  declare iconMirror: boolean;
  /** Icons per state: `default`, `pressed`, `loading`, `success`, `error`. */
  declare iconStates: Record<string, string> | undefined;
  /** Fetches the SVG path data of an icon name that is not registered yet. */
  declare iconLoader: ((name: string) => Promise<string>) | undefined;
  declare iconPressed: string | undefined;
  declare descriptionPlacement: 'below' | 'hidden' | undefined;
  declare describeDescription: boolean;
  /** Keyboard shortcut hint such as `Mod+S`. */
  declare shortcut: string | undefined;
  declare badge: number | undefined;
  declare badgeMax: number | undefined;
  declare badgeFormat: 'standard' | 'compact' | undefined;
  /** Accessible badge text; `{count}` is replaced with the exact count. */
  declare badgeLabel: string | undefined;
  declare badgePlacement: 'inline' | 'corner' | undefined;
  declare hideWhenZero: boolean;
  declare locale: string | undefined;
  /** Overrides the locale's digits in the badge, for example `arab`. */
  declare numberingSystem: string | undefined;
  /** Derives right-to-left from the script of `locale`. */
  declare autoDirFromLocale: boolean;
  /** Isolates the label's bidi run (default `true`). */
  declare isolateLabel: boolean;
  /** Runs `onActivate` only after the press has painted. */
  declare deferAction: boolean;
  /** Written as `data-testid` on the focusable element. */
  declare testId: string | undefined;
  declare dot: 'info' | 'success' | 'warning' | 'danger' | undefined;
  declare dotLabel: string | undefined;
  declare avatarSrc: string | undefined;
  declare avatarName: string | undefined;
  declare imageSrc: string | undefined;
  declare imageAlt: string | undefined;
  declare caret: boolean;
  declare expanded: boolean | undefined;
  declare hasPopup: 'menu' | 'listbox' | 'dialog' | 'tree' | 'grid' | undefined;
  declare labelLines: number | undefined;
  declare announceChanges: boolean;
  declare announceThrottleMs: number;
  declare announcePoliteness: 'polite' | 'assertive';
  /** Replaces the default content; receives the current button context. */
  declare renderContent:
    | ((context: {
        label: string;
        pressed: boolean | undefined;
        loading: boolean;
        disabled: boolean;
        badge: number | undefined;
      }) => unknown)
    | undefined;
  declare toggleable: boolean;
  /** Toggle state; kept in sync with `pressed`. */
  declare selected: boolean | undefined;
  /** When set, activation requests a change and the owner updates `selected`. */
  declare controlled: boolean;
  declare readOnly: boolean;

  static override properties: PropertyDeclarations = {
  iconDecorative: {
      attribute: 'icon-decorative',
      converter: defaultTrueConverter,
    },
  iconLabel: { attribute: 'icon-label' },
  iconClass: { attribute: 'icon-class' },
  iconSprite: { attribute: 'icon-sprite' },
  iconGap: { attribute: 'icon-gap' },
  iconMirror: { type: Boolean, attribute: 'icon-mirror' },
  iconStates: { type: Object, attribute: 'icon-states' },
  iconLoader: { attribute: false },
  iconPressed: { attribute: 'icon-pressed' },
  descriptionPlacement: {
      attribute: 'description-placement',
      reflect: true,
    },
  describeDescription: {
      attribute: 'describe-description',
      converter: defaultTrueConverter,
    },
  shortcut: {},
  badge: { type: Number },
  badgeMax: { type: Number, attribute: 'badge-max' },
  badgeFormat: { attribute: 'badge-format' },
  badgeLabel: { attribute: 'badge-label' },
  badgePlacement: { attribute: 'badge-placement' },
  hideWhenZero: { type: Boolean, attribute: 'hide-when-zero' },
  locale: {},
  numberingSystem: { attribute: 'numbering-system' },
  autoDirFromLocale: { type: Boolean, attribute: 'auto-dir-from-locale' },
  isolateLabel: {
      attribute: 'isolate-label',
      converter: defaultTrueConverter,
    },
  deferAction: { type: Boolean, attribute: 'defer-action' },
  testId: { attribute: 'test-id' },
  dot: {},
  dotLabel: { attribute: 'dot-label' },
  avatarSrc: { attribute: 'avatar-src' },
  avatarName: { attribute: 'avatar-name' },
  imageSrc: { attribute: 'image-src' },
  imageAlt: { attribute: 'image-alt' },
  caret: { type: Boolean, reflect: true },
  expanded: {
      converter: optionalBooleanConverter,
    },
  hasPopup: { attribute: 'has-popup' },
  labelLines: { type: Number, attribute: 'label-lines' },
  announceChanges: { type: Boolean, attribute: 'announce-changes' },
  announceThrottleMs: { type: Number, attribute: 'announce-throttle-ms' },
  announcePoliteness: { attribute: 'announce-politeness' },
  renderContent: { attribute: false },
  toggleable: { type: Boolean, reflect: true },
  selected: { type: Boolean },
  controlled: { type: Boolean },
  readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
  };

  constructor() {
    super();
    this.iconDecorative = true;
    this.iconMirror = false;
    this.describeDescription = true;
    this.hideWhenZero = false;
    this.caret = false;
    this.announceChanges = false;
    this.announceThrottleMs = 1000;
    this.announcePoliteness = 'polite';
    this.toggleable = false;
    this.controlled = false;
    this.readOnly = false;
    this.autoDirFromLocale = false;
    this.isolateLabel = true;
    this.deferAction = false;
  }
}
