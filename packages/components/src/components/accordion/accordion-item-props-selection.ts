import type { PropertyDeclarations } from 'lit';

import { html } from 'lit';

import { WarAccordionItemBehaviorProps } from './accordion-item-props-behavior.js';

/** Testing, selection and handle properties of an accordion item. */
export abstract class WarAccordionItemSelectionProps extends WarAccordionItemBehaviorProps {
  static override properties: PropertyDeclarations = {
    sticky: { type: Boolean, reflect: true },
    instant: { type: Boolean },
    testIdsEnabled: { attribute: false },
    testIdPrefix: { attribute: 'test-id-prefix' },
    testId: { attribute: 'test-id' },
    errorCount: { type: Number, attribute: 'error-count', reflect: true },
    selectionMode: { attribute: false },
    selected: { type: Boolean, reflect: true },
    selectable: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'selectable',
    },
    selectionPosition: { attribute: false },
    selectLabel: { attribute: false },
    handleLabel: { attribute: false },
    keepMounted: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'keep-mounted',
    },
    value: { type: String, reflect: true },
    header: { type: String },
    subtitle: { type: String },
  };

  /** Stable identifier of the item; generated when omitted. */
  declare value: string;
  /** Header text, used when no header slot content is given. */
  declare header: string;
  /** Subtitle text, used when no subtitle slot content is given. */
  declare subtitle: string;
  declare sticky: boolean;
  /** Skips transitions for this item (test mode). */
  declare instant: boolean;
  declare testIdsEnabled: boolean;
  declare testIdPrefix: string;
  declare testId: string;
  declare errorCount: number;
  declare selectionMode: 'none' | 'single' | 'multiple';
  declare selected: boolean;
  declare selectable: boolean;
  declare selectionPosition: 'start' | 'end';
  declare selectLabel: string;
  declare handleLabel: string;
  declare keepMounted: boolean;

  constructor() {
    super();
    this.sticky = false;
    this.instant = false;
    this.testIdsEnabled = false;
    this.testIdPrefix = 'war-accordion';
    this.testId = '';
    this.errorCount = 0;
    this.selectionMode = 'none';
    this.selected = false;
    this.selectable = true;
    this.selectionPosition = 'start';
    this.selectLabel = '';
    this.handleLabel = '';
    this.keepMounted = true;
    this.value = '';
    this.header = '';
    this.subtitle = '';
  }
}
