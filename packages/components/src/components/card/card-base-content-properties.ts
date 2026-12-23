import type { PropertyDeclarations } from 'lit';
import { CardStaticApiBase } from './card-base-static-api.js';

/** Declares the heading, subtitle, meta, body, footer and label properties of the card. */
export class CardContentPropertiesBase extends CardStaticApiBase {
  static override properties: PropertyDeclarations = {
    heading: { type: String },
    subtitle: { type: String },
    meta: { type: String },
    metaPosition: { attribute: 'meta-position', reflect: true },
    body: { type: String },
    footer: { type: String },
    headingLevel: { type: Number, attribute: 'heading-level' },
    label: { type: String },
    labelVisible: { type: Boolean, attribute: 'label-visible', reflect: true },
    flush: { type: Boolean, reflect: true },
  };

  /** Short heading; the accessible name of the card when `label` is absent. */
  declare heading: string;

  declare subtitle: string;

  declare meta: string;

  declare metaPosition: 'header' | 'footer';

  declare body: string;

  declare footer: string;

  declare headingLevel: number;

  declare label: string;

  declare labelVisible: boolean;

  declare flush: boolean;

  constructor() {
    super();
    this.heading = '';
    this.subtitle = '';
    this.meta = '';
    this.metaPosition = 'header';
    this.body = '';
    this.footer = '';
    this.headingLevel = 3;
    this.label = '';
    this.labelVisible = false;
    this.flush = false;
  }
}
