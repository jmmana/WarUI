import type { PropertyDeclarations } from 'lit';
import { CardTextLayoutPropertiesBase } from './card-base-text-layout-properties.js';

/** Declares the media state, badge, overlay, collapse, announcement, validation and loading properties of the card. */
export class CardStatePropertiesBase extends CardTextLayoutPropertiesBase {
  static override properties: PropertyDeclarations = {
    mediaReady: { state: true },
    mediaState: { state: true },
    clampOverflow: { state: true },
    clampExpanded: { state: true },
    avatarFailed: { state: true },
    scrollOverflow: { state: true },
    badge: { type: String },
    badgeLabel: { attribute: 'badge-label' },
    overlayPosition: { attribute: 'overlay-position', reflect: true },
    overlayDecorative: { type: Boolean, attribute: 'overlay-decorative' },
    divided: { type: Boolean, reflect: true },
    showDivider: {
      attribute: 'show-divider',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    collapsible: { type: Boolean, reflect: true },
    expanded: { type: Boolean, reflect: true },
    focusOnExpand: { type: Boolean, attribute: 'focus-on-expand' },
    restoreFocus: {
      attribute: 'restore-focus',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    announceChanges: { type: Boolean, attribute: 'announce-changes' },
    politeness: { reflect: true },
    liveRegion: { attribute: 'live-region' },
    announceDelay: { type: Number, attribute: 'announce-delay' },
    forcedColors: { attribute: 'forced-colors', reflect: true },
    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? null : 'false'),
      },
    },
    minTouchTarget: { type: Number, attribute: 'min-touch-target' },
    reorderInstructions: { attribute: 'reorder-instructions' },
    controlled: { type: Boolean, reflect: true },
    defaultExpanded: { type: Boolean, attribute: 'default-expanded' },
    ssrExpanded: {
      attribute: 'ssr-expanded',
      converter: {
        fromAttribute: (v: string | null) => v !== null && v !== 'false',
      },
    },
    validationFor: { attribute: 'validation-for' },
    validationErrors: { attribute: false },
    hideWhenValid: {
      type: Boolean,
      attribute: 'hide-when-valid',
      reflect: true,
    },
    validationNative: { state: true },
    visible: {
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? null : 'false'),
      },
    },
    liveUpdates: { type: Boolean, attribute: 'live-updates' },
    loading: { type: Boolean, reflect: true },
    skeletonLines: { type: Number, attribute: 'skeleton-lines' },
    empty: { type: String },
    emptyAlign: { attribute: 'empty-align', reflect: true },
  };

  declare protected mediaReady: boolean;

  declare protected mediaState: 'idle' | 'loaded' | 'error';

  declare protected clampOverflow: boolean;

  declare protected clampExpanded: boolean;

  declare protected avatarFailed: boolean;

  declare protected scrollOverflow: boolean;

  declare badge: string;

  declare badgeLabel: string;

  declare overlayPosition:
    'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

  declare overlayDecorative: boolean;

  declare divided: boolean;

  declare showDivider: boolean;

  declare collapsible: boolean;

  declare expanded: boolean;

  /** Moves focus into the body when the user expands the card. */
  declare focusOnExpand: boolean;

  /** Returns focus to the expand control when the user collapses the card (default true). */
  declare restoreFocus: boolean;

  /** Announces expansion and named selection changes. */
  declare announceChanges: boolean;

  declare politeness: 'polite' | 'assertive' | 'off';

  /** Id of an element in the same root that receives the announcements instead of the built-in region. */
  declare liveRegion: string;

  declare announceDelay: number;

  declare forcedColors: 'auto' | 'on' | 'off';

  declare respectReducedMotion: boolean;

  declare minTouchTarget: number;

  declare reorderInstructions: string;

  declare controlled: boolean;

  /** Initial `expanded` of an uncontrolled card; read once on the first render. */
  declare defaultExpanded: boolean;

  /** `expanded` state of the server markup, adopted by the first client render. */
  declare ssrExpanded: boolean;

  /** Ids of the form or controls whose validation messages the card shows. */
  declare validationFor: string;

  /** Messages from a form library; shown together with the native ones. */
  declare validationErrors: string[];

  /** Hides the card while it has no validation messages. */
  declare hideWhenValid: boolean;

  declare protected validationNative: string[];

  declare visible: boolean;

  declare liveUpdates: boolean;

  declare loading: boolean;

  declare skeletonLines: number;

  declare empty: string;

  declare emptyAlign: 'center' | 'stretch';

  constructor() {
    super();
    this.mediaReady = false;
    this.mediaState = 'idle';
    this.clampOverflow = true;
    this.clampExpanded = false;
    this.avatarFailed = false;
    this.scrollOverflow = true;
    this.badge = '';
    this.badgeLabel = '';
    this.overlayPosition = 'top-end';
    this.overlayDecorative = false;
    this.divided = false;
    this.showDivider = true;
    this.collapsible = false;
    this.expanded = false;
    this.controlled = false;
    this.defaultExpanded = false;
    this.ssrExpanded = false;
    this.validationFor = '';
    this.validationErrors = [];
    this.hideWhenValid = false;
    this.validationNative = [];
    this.focusOnExpand = false;
    this.restoreFocus = true;
    this.announceChanges = false;
    this.politeness = 'polite';
    this.liveRegion = '';
    this.announceDelay = 250;
    this.forcedColors = 'auto';
    this.respectReducedMotion = true;
    this.minTouchTarget = 44;
    this.reorderInstructions = '';
    this.visible = true;
    this.liveUpdates = false;
    this.loading = false;
    this.skeletonLines = 3;
    this.empty = '';
    this.emptyAlign = 'center';
  }
}
