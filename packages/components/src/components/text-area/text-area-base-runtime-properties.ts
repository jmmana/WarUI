import { booleanDefaultTrue } from './text-area-converters.js';
import type { WarTextAreaResolvedTheme } from './text-area-theming-helpers.js';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseViewStateProperties } from './text-area-base-view-state-properties.js';

/** Resize, test hook, diagnostics and internal view state properties of the text area.
 *
 * @attr {boolean} test-hooks - Enables `data-testid` propagation and local `eventLog` recording (can be disabled in production).
 * @attr {string} fixed-locale - Fixed BCP-47 locale override for deterministic cross-environment formatting.
 * @attr {boolean} diagnostics-panel - Shows the local, keyboard-operable diagnostics panel (off by default).
 */
export abstract class TextAreaBaseRuntimeProperties extends TextAreaBaseViewStateProperties {
  static override properties: PropertyDeclarations = {
    testHooks: {
      attribute: 'test-hooks',
      converter: booleanDefaultTrue,
    },

    clock: { attribute: false },

    fixedLocale: { type: String, attribute: 'fixed-locale', reflect: true },

    diagnosticsPanel: {
      type: Boolean,
      attribute: 'diagnostics-panel',
      reflect: true,
    },

    featureLoader: { attribute: false },

    focused: { state: true },

    hovered: { state: true },

    hasSelection: { state: true },

    hasLabelSlot: { state: true },

    hasTooltipSlot: { state: true },

    hasEmptySlot: { state: true },

    isSystemDarkScheme: { state: true },

    scopedThemeState: { state: true },

    scopedDensityState: { state: true },

    autoGrowHeightPx: { state: true },

    autoGrowOverflowY: { state: true },

    isFocusVisible: { state: true },

    isTooltipOpen: { state: true },

    changeSummary: { state: true },
  };

  declare testHooks: boolean;

  /** @type {() => number} */
  declare clock: (() => number) | undefined;

  declare fixedLocale: string;

  declare diagnosticsPanel: boolean;

  /** @type {(feature: string) => Promise<unknown>} */
  declare featureLoader: ((feature: string) => Promise<unknown>) | undefined;

  private declare focused: boolean;

  private declare hovered: boolean;

  private declare hasSelection: boolean;

  private declare hasLabelSlot: boolean;

  private declare hasTooltipSlot: boolean;

  private declare hasEmptySlot: boolean;

  private declare isSystemDarkScheme: boolean;

  private declare scopedThemeState: WarTextAreaResolvedTheme | undefined;

  private declare scopedDensityState:
    | 'compact'
    | 'comfortable'
    | 'spacious'
    | undefined;

  private declare autoGrowHeightPx: number | undefined;

  private declare autoGrowOverflowY: 'auto' | 'hidden' | undefined;

  private declare isFocusVisible: boolean;

  private declare isTooltipOpen: boolean;

  declare changeSummary: string;

  constructor() {
    super();
    this.testHooks = true;
    this.clock = undefined;
    this.fixedLocale = '';
    this.diagnosticsPanel = false;
    this.featureLoader = undefined;
    this.focused = false;
    this.hovered = false;
    this.hasSelection = false;
    this.hasLabelSlot = false;
    this.hasTooltipSlot = false;
    this.hasEmptySlot = false;
    this.isSystemDarkScheme = false;
    this.scopedThemeState = undefined;
    this.scopedDensityState = undefined;
    this.autoGrowHeightPx = undefined;
    this.autoGrowOverflowY = undefined;
    this.isFocusVisible = false;
    this.isTooltipOpen = false;
    this.changeSummary = '';
  }

}
