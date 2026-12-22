import { numericAttribute } from './empty-state-messages.js';
import { type WarEmptyStateStep, type WarEmptyStateLink, type WarEmptyStateDataState, type WarEmptyStatePreset, type WarEmptyStateBinding } from './empty-state-types.js';
import { type PropertyDeclarations } from 'lit';
import { EmptyStateContentProperties } from './empty-state-content-properties.js';

/** Behavior properties of the empty state. */
export class EmptyStateBehaviorProperties extends EmptyStateContentProperties {
  /** Runs the step. @exception default-path */
  static override properties: PropertyDeclarations = {
    createDenied: { type: String, attribute: 'create-denied' },
    importEnabled: { type: Boolean, attribute: 'import-enabled' },
    filterCount: {
      type: Number,
      attribute: 'filter-count',
      converter: numericAttribute,
    },
    suggestions: { attribute: false },
    steps: { attribute: false },
    helpLinks: { attribute: false },
    media: { attribute: false },
    support: { attribute: false },
    dismissible: { type: Boolean },
    persistKey: { type: String, attribute: 'persist-key' },
    retryIn: { type: Number, attribute: 'retry-in' },
    undo: { type: Number },
    actionContext: { attribute: false },
    dismissed: { state: true },
    remaining: { state: true },
    undoActive: { state: true },
    mediaOpen: { state: true },
    items: { attribute: false },
    autoShow: { type: Boolean, attribute: 'auto-show' },
    state: { type: String },
    filtered: { type: Boolean },
    audience: { type: String },
    context: { type: String },
    audiencePresets: { attribute: false },
    printMode: { type: String, attribute: 'print-mode', reflect: true },
    boundData: { state: true },
    shown: { state: true },
    registryVersion: { state: true },
    theme: { type: String, reflect: true },
    density: { type: String, reflect: true },
    palette: { type: String, reflect: true },
    fontScale: { type: String, attribute: 'font-scale', reflect: true },
    announceLevel: { type: String, attribute: 'announce-level' },
    textAlternative: {
      type: String,
      attribute: 'text-alternative',
      reflect: true,
    },
    tooltip: { type: String },
    showOnFocus: {
      attribute: 'show-on-focus',
      converter: (value: string | null) => value !== 'false',
    },
    tooltipOpen: { state: true },
    motion: { type: String, reflect: true },
    touchTargets: {
      attribute: 'touch-targets',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: boolean) => (value === false ? 'false' : null),
      },
      reflect: true,
    },
    selectedSuggestion: { state: true },
  };

  /** Choose whether a disallowed create action is hidden or disabled. */
  declare createDenied: 'hide' | 'disable';

  /** Offer file import and sample data, forwarding the selection to the host. */
  declare importEnabled: boolean;

  /** Number of filters to include in the clear action label. */
  declare filterCount: number;

  /** Host-provided search alternatives. */
  declare suggestions: readonly string[] | undefined;

  /** Host-provided checklist labels and completion. */
  declare steps: readonly WarEmptyStateStep[] | undefined;

  /** Available help destinations. */
  declare helpLinks: readonly WarEmptyStateLink[] | undefined;

  /** On-demand tutorial video resource. */
  declare media: WarEmptyStateLink | undefined;

  /** Label for a support action. The context is forwarded to the host. */
  declare support: string;

  /** Allow dismissal by the user. */
  declare dismissible: boolean;

  /** Optional local-storage identifier for dismissal. */
  declare persistKey: string;

  /** Delay before one automatic retry, in milliseconds. */
  declare retryIn: number;

  /** Time to offer undo, in milliseconds. */
  declare undo: number;

  /** Host data attached to action events. */
  declare actionContext: unknown;

  declare protected dismissed: boolean;

  declare protected remaining: number;

  declare protected undoActive: boolean;

  declare protected mediaOpen: boolean;

  /** Collection whose length controls the state when autoShow is enabled. */
  declare items: readonly unknown[] | undefined;

  declare autoShow: boolean;

  /** Explicit state overrides the collection and host binding. */
  declare state: WarEmptyStateDataState | undefined;

  declare filtered: boolean;

  /** Host-selected audience key. Holds no role or tenant identifiers by default. */
  declare audience: string;

  /** Key of a preset registered with registerPreset. */
  declare context: string;

  /** Host-provided audience overrides. */
  declare audiencePresets:
    Readonly<Record<string, WarEmptyStatePreset>> | undefined;

  /** Choose full output, message without actions, or hide in print. */
  declare printMode: 'full' | 'message' | 'hide' | undefined;

  declare protected boundData: WarEmptyStateBinding | undefined;

  declare protected shown: boolean;

  declare protected registryVersion: number;

  /** Scoped theme. Omit to inherit the surrounding theme. */
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | undefined;

  /** Layout density, independent of illustration scale. */
  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;

  /** Named illustration colour scale. */
  declare palette: 'sequential' | 'diverging' | 'categorical' | undefined;

  /** Text scale, independent of illustration size. */
  declare fontScale: 'small' | 'normal' | 'large' | undefined;

  /** Automatic and manual announcements use a single polite region. */
  declare announceLevel: 'off' | 'brief' | 'detailed';

  /** Visibility of the generated plain text representation. */
  declare textAlternative: 'hidden' | 'assistive' | 'visible';

  /** Plain-text supplementary details for the built-in tooltip trigger. */
  declare tooltip: string;

  /** Open the tooltip when its trigger receives focus. */
  declare showOnFocus: boolean;

  /** Respect the system motion preference or explicitly override it. */
  declare motion: 'auto' | 'reduce' | 'full';

  /** Keep internal and directly slotted controls at least 44 CSS pixels high. */
  declare touchTargets: boolean;

  declare protected tooltipOpen: boolean;

  declare protected selectedSuggestion: string;

  constructor() {
    super();
    this.createDenied = 'hide';
    this.importEnabled = false;
    this.filterCount = 0;
    this.support = '';
    this.dismissible = false;
    this.persistKey = '';
    this.retryIn = 0;
    this.undo = 0;
    this.dismissed = false;
    this.remaining = 0;
    this.undoActive = false;
    this.mediaOpen = false;
    this.autoShow = false;
    this.filtered = false;
    this.audience = '';
    this.context = '';
    this.shown = true;
    this.registryVersion = 0;
    this.announceLevel = 'brief';
    this.textAlternative = 'hidden';
    this.tooltip = '';
    this.showOnFocus = true;
    this.tooltipOpen = false;
    this.motion = 'auto';
    this.touchTargets = true;
    this.selectedSuggestion = '';
  }
}
