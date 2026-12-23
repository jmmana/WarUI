import type { PropertyDeclarations } from 'lit';
import type { WarCopyState } from './copy-button-types.js';
import { CopyPerformancePropertiesBase } from './copy-button-base-performance-properties.js';

/** Declares the working, count, preview, confirm, accessibility and tooltip state properties of the copy button. */
export class CopyStatusPropertiesBase extends CopyPerformancePropertiesBase {
  static override properties: PropertyDeclarations = {
    working: { state: true },
    count: { state: true },
    tip: { state: true },
    previewShown: { state: true },
    manualText: { state: true },
    isEmpty: { state: true },
    drawn: { state: true },
    announcement: { state: true },
    clearRemaining: { state: true },
    confirmOpen: { state: true },
    confirmPromptText: { state: true },
    itemStates: { state: true },
    announceLevel: { attribute: 'announce-level', reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    tooltip: { reflect: true },
    showOnFocus: {
      type: Boolean,
      attribute: 'show-on-focus',
      converter: {
        fromAttribute: (v: string | null) => v !== null && v !== 'false',
      },
    },
    motion: { reflect: true },
    touchTargets: {
      type: Boolean,
      attribute: 'touch-targets',
      reflect: true,
    },
    itemPosition: { type: Number, attribute: 'item-position' },
    itemCount: { type: Number, attribute: 'item-count' },
    itemRole: { attribute: 'item-role', reflect: true },
    forcedPreview: {
      type: Boolean,
      attribute: 'forced-preview',
      reflect: true,
    },
    tooltipOpen: { state: true },
  };

  declare protected working: boolean;

  declare protected count: number;

  declare protected tip: string;

  declare protected previewShown: string;

  declare protected manualText: string;

  declare protected isEmpty: boolean;

  declare protected drawn: number;

  declare protected announcement: string;

  declare protected clearRemaining: number;

  declare protected confirmOpen: boolean;

  declare protected confirmPromptText: string;

  declare protected itemStates: Readonly<Record<string, WarCopyState>>;

  declare announceLevel: 'off' | 'brief' | 'verbose';

  declare textAlternative: 'none' | 'assistive' | 'visible';

  declare tooltip: string;

  declare showOnFocus: boolean;

  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTargets: boolean;

  declare itemPosition: number | undefined;

  declare itemCount: number | undefined;

  declare itemRole:
    'button' | 'menuitem' | 'option' | 'radio' | 'tab' | undefined;

  declare forcedPreview: boolean;

  declare protected tooltipOpen: boolean;

  constructor() {
    super();
    this.working = false;
    this.announcement = '';
    this.count = 0;
    this.tip = '';
    this.previewShown = '';
    this.manualText = '';
    this.isEmpty = false;
    this.drawn = 0;
    this.clearRemaining = 0;
    this.confirmOpen = false;
    this.confirmPromptText = '';
    this.itemStates = {};
    this.announceLevel = 'brief';
    this.textAlternative = 'none';
    this.tooltip = '';
    this.showOnFocus = true;
    this.motion = 'auto';
    this.touchTargets = false;
    this.forcedPreview = false;
    this.tooltipOpen = false;
  }
}
