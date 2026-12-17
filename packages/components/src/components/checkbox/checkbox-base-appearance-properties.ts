import type { WarCheckbox } from './war-checkbox.js';
import type { WarCheckboxValidator } from './checkbox-types.js';
import type { PropertyDeclarations } from 'lit';
import { CheckboxBaseActivationProperties } from './checkbox-base-activation-properties.js';

/** Validator, size, color, icon and diagnostic properties of the checkbox. */
export abstract class CheckboxBaseAppearanceProperties extends CheckboxBaseActivationProperties {
  static override properties: PropertyDeclarations = {
    validator: { attribute: false },

    validationSummary: { attribute: false },

    size: { type: String, reflect: true },

    shape: { type: String, reflect: true },

    color: { type: String, reflect: true },

    density: { type: String, reflect: true },

    checkedIcon: { type: String, attribute: 'checked-icon' },

    indeterminateIcon: { type: String, attribute: 'indeterminate-icon' },

    variant: { type: String, reflect: true },

    theme: { type: String, reflect: true },

    testMode: { type: Boolean, attribute: 'test-mode', reflect: true },

    performanceMetrics: {
      type: Boolean,
      attribute: 'performance-metrics',
      reflect: true,
    },

    focusRing: { type: Boolean, attribute: 'focus-ring', reflect: true },
  };

  declare validator: WarCheckboxValidator | undefined;

  declare validationSummary: HTMLElement | undefined;

  declare size: 'sm' | 'md' | 'lg';

  declare shape: 'square' | 'rounded' | 'circle';

  declare color: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare checkedIcon: string;

  declare indeterminateIcon: string;

  declare variant: 'outlined' | 'filled';

  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';

  declare testMode: boolean;

  declare performanceMetrics: boolean;

  declare focusRing: boolean;

  constructor() {
    super();
    this.validator = undefined;
    this.validationSummary = undefined;
    this.size = 'md';
    this.shape = 'rounded';
    this.color = 'primary';
    this.density = 'comfortable';
    this.checkedIcon = '';
    this.indeterminateIcon = '';
    this.variant = 'filled';
    this.theme = 'auto';
    this.testMode = false;
    this.performanceMetrics = false;
    this.focusRing = true;
  }

}
