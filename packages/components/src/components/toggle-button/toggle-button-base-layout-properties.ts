import type { PropertyDeclarations } from 'lit';

import type * as History from './features/history.js';

import { WarElement } from '../../base/war-element.js';

/** Locale, theme, variant, colour, alignment and form-state properties of the toggle button. */
export abstract class WarToggleButtonBaseLayoutProperties extends WarElement {
  static override properties: PropertyDeclarations = {
    tooltip: { reflect: true },
    indicator: { reflect: true },
    wrapLabel: { type: Boolean, attribute: 'wrap-label', reflect: true },
    locale: { reflect: true },
    i18n: { attribute: false },
    theme: { reflect: true },
    variant: { reflect: true },
    color: { reflect: true },
    align: { reflect: true },
    fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
    slotText: { state: true },
    disabledByForm: { state: true },
  };

  declare tooltip: string | undefined;
  declare indicator: string | undefined;
  declare wrapLabel: boolean;
  declare private slotText: string;
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast' | undefined;
  declare variant: 'outlined' | 'filled' | 'ghost' | 'soft' | undefined;
  declare color:
      'default' | 'primary' | 'success' | 'warning' | 'danger' | undefined;
  declare align: 'center' | 'start' | 'space-between' | undefined;
  declare fullWidth: boolean;
  /** BCP 47 language of the spoken strings and number formatting; empty uses `lang` and `<war-ui-config>`. */
    declare locale: string | undefined;
  /** Partial overrides of the spoken state names. */
    declare i18n: { pressed?: string; notPressed?: string } | undefined;
  declare private disabledByForm: boolean;

  constructor() {
    super();
    this.slotText = '';
    this.wrapLabel = false;
    this.disabledByForm = false;
  }
}
