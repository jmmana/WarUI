import { numericReferenceStates } from './numeric-diagnostics.js';
import { exportNumericTokens } from './numeric-theme.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { numericStyles } from './numeric-styles.js';
import { en as numericEnglish } from '@warlockcode/warui-core/i18n/messages/numeric-text-box';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarNumericChangeDetail } from './numeric-types.js';
import { getNumericTextBoxHost } from './numeric-host.js';
import { exportTokens } from './numeric-tokens.js';
import './numeric-state.js';
import './numeric-editing.js';
import type { PropertyDeclarations } from 'lit';
import { NumericBaseValueProperties } from './numeric-base-value-properties.js';
import { NumericBaseInputProperties } from './numeric-base-input-properties.js';
import { NumericBaseUiProperties } from './numeric-base-ui-properties.js';
import { NumericBaseIntegrationProperties } from './numeric-base-integration-properties.js';

export type { NumericStats, WarNumericChangeDetail } from './numeric-types.js';

registerMessages('numeric-text-box', 'en', numericEnglish);

/** Typed events of WarNumericTextBox, keyed by event name. */
export interface WarNumericEventMap {
  'war-change': CustomEvent<WarNumericChangeDetail>;
  'war-commit': CustomEvent<WarNumericChangeDetail>;
  'war-input': CustomEvent<WarNumericChangeDetail>;
  'war-cell-move': CustomEvent<{
    direction: 'up' | 'down' | 'next' | 'previous';
    value: number | null;
  }>;
}

/**
 * A text field that holds a number or null, exposed as a spin button.
 * @tag war-numeric-text-box
 * @fires {Event} invalid
 * @fires war-change - The committed value changed.
 * @csspart label - Field label.
 * @csspart input - Native field.
 * @csspart description - Helper text.
 * @csspart row - Row holding the field and its buttons.
 * @csspart spinner - Increase and decrease buttons (also spinner-up, spinner-down).
 * @csspart spinners - Group of spin buttons.
 * @csspart clear - Clear button.
 * @csspart valid - Valid indicator.
 * @csspart adornment-start - Content before the field.
 * @csspart adornment-end - Content after the field.
 * @csspart caption - Caption below the field.
 * @csspart range-bar - Range bar.
 * @csspart range - Range slider.
 * @csspart converted - Converted amount.
 * @csspart tooltip - Tooltip.
 * @csspart empty - Content shown while empty.
 * @slot start - Content before the field.
 * @slot end - Content after the field.
 * @slot caption - Caption content.
 * @slot tooltip - Tooltip content.
 * @slot empty - Content shown while the field is empty.
 */
export class WarNumericTextBox extends NumericBaseIntegrationProperties {
  static override properties: PropertyDeclarations = {
    ...NumericBaseValueProperties.properties,
    ...NumericBaseInputProperties.properties,
    ...NumericBaseUiProperties.properties,
    ...NumericBaseIntegrationProperties.properties,
  };

  static readonly formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  /** Loaded when one of their properties is set; `numeric-text-box/full` loads all. */
  static override features = defineFeatures({
    range: {
      props: { rangeBar: false, rangeBarEditable: false },
      load: () => import('./features/range.js'),
    },
    pseudo: {
      props: { pseudoLocale: false },
      load: () => import('./features/pseudo-locale.js'),
    },
    assist: {
      props: {
        animateChanges: false,
        suggestions: '',
        asyncValidator: undefined,
        link: '',
        formula: '',
        pairWith: '',
        convertTo: '',
      },
      load: () => import('./features/assist.js'),
    },
  });

  static override styles = numericStyles;

  private features: Promise<void> | undefined;

  /** CSS text of the tokens in effect for this field. */
  exportTokens(selector = ':root'): string { return exportTokens(getNumericTextBoxHost(this), selector); }

  /** CSS text of every token with its default, for a stylesheet. */
  static exportTokens(selector = ':root'): string {
    return exportNumericTokens({}, selector);
  }

  /** Named configurations used for visual regression and documentation. */
  static readonly referenceStates = numericReferenceStates;

  /** Defines this component under another tag, for micro-frontends and namespaced pages. */
  static registerAs(tag: string): string {
    if (!customElements.get(tag))
      customElements.define(tag, class extends WarNumericTextBox {});
    return tag;
  }

  /** Defines this component as `<prefix>-numeric-text-box`. */
  static registerWithPrefix(prefix: string): string {
    return WarNumericTextBox.registerAs(`${prefix}-numeric-text-box`);
  }

  private static readonly definitionKeys = [
    'value',
    'exact',
    'valueType',
    'min',
    'max',
    'step',
    'integer',
    'decimals',
    'roundingMode',
    'clamp',
    'allowNegative',
    'allowedValues',
    'locale',
    'format',
    'currency',
    'currencyDisplay',
    'unit',
    'unitDisplay',
    'notation',
    'numberingSystem',
    'prefix',
    'suffix',
    'label',
    'description',
    'placeholder',
    'required',
    'warnAbove',
    'warnBelow',
    'hint',
    'size',
    'align',
    'tabularNums',
    'submitFormat',
    'convertTo',
    'rates',
  ] as const;

  /** Plain JSON description of the field, the same on server and client. */
  toDefinition(): Record<string, unknown> {
    const definition: Record<string, unknown> = {};
    for (const key of WarNumericTextBox.definitionKeys) {
      const item = (this as unknown as Record<string, unknown>)[key];
      if (item !== undefined) definition[key] = item;
    }
    return definition;
  }

  /** Applies a definition made by toDefinition; unknown keys are ignored. */
  fromDefinition(definition: Record<string, unknown>): this {
    for (const key of WarNumericTextBox.definitionKeys)
      if (key in definition) Object.assign(this, { [key]: definition[key] });
    return this;
  }

  constructor() {
    super();
    this.addEventListener('pointerenter', () => (getNumericTextBoxHost(this).hovered = true));
    this.addEventListener('pointerleave', () => (getNumericTextBoxHost(this).hovered = false));
  }
}

defineWarElement('numeric-text-box', WarNumericTextBox);
