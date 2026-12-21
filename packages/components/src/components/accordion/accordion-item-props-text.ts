import type { PropertyDeclarations } from 'lit';

import {
  accordionEnglish,
  type WarAccordionMessages,
  type WarAccordionMessageLocales,
} from './accordion-messages.js';
import { html } from 'lit';

import type { WarAccordionHeaderTextOverflow } from './accordion-intl.js';

import { WarAccordionItemSelectionProps } from './accordion-item-props-selection.js';

/** Labels, locale and layout properties of an accordion item. */
export abstract class WarAccordionItemTextProps extends WarAccordionItemSelectionProps {
  static override properties: PropertyDeclarations = {
    messageLocales: { attribute: false },
    contentDir: { attribute: 'content-dir' },
    countText: { attribute: false },
    headerTextOverflow: { attribute: 'header-text-overflow', reflect: true },
    headerMaxLines: { type: Number, attribute: 'header-max-lines' },
    idPrefix: { attribute: 'id-prefix' },
    position: { type: Number },
    setSize: { type: Number },
    headerWrap: { attribute: 'header-wrap', reflect: true },
    regionLabel: {},
    toggleLabel: {},
    regionRole: { type: Boolean },
    messages: { attribute: false },
    headerTabIndex: { type: Number, attribute: false },
    hiddenUntilFound: { type: Boolean, attribute: 'hidden-until-found' },
    dragHandle: { type: Boolean, attribute: 'drag-handle' },
    grabbed: { type: Boolean, reflect: true },
  };

  declare idPrefix: string;
  declare position: number;
  declare setSize: number;
  declare messageLocales: WarAccordionMessageLocales;
  declare contentDir: string;
  declare countText: string;
  declare headerTextOverflow: WarAccordionHeaderTextOverflow;
  declare headerMaxLines: number;
  declare headerWrap: 'wrap' | 'truncate';
  declare regionLabel: string;
  declare toggleLabel: string;
  declare regionRole: boolean;
  declare messages: WarAccordionMessages;
  declare headerTabIndex: number;
  declare hiddenUntilFound: boolean;
  declare dragHandle: boolean;
  declare grabbed: boolean;

  constructor() {
    super();
    this.idPrefix = '';
    this.position = 0;
    this.setSize = 0;
    this.messageLocales = {};
    this.contentDir = '';
    this.countText = '';
    this.headerTextOverflow = 'wrap';
    this.headerMaxLines = 2;
    this.headerWrap = 'wrap';
    this.regionLabel = '';
    this.toggleLabel = '';
    this.regionRole = true;
    this.messages = accordionEnglish;
    this.headerTabIndex = 0;
    this.hiddenUntilFound = false;
    this.dragHandle = false;
    this.grabbed = false;
  }
}
