import type { PropertyDeclarations } from 'lit';

import { flag } from './stack-shared.js';

import { WarStackBaseLocaleProperties } from './stack-base-locale-properties.js';

/** Basis, viewport, inline, sizing, overflow and aspect ratio properties of the stack. */
export abstract class WarStackBaseSizeProperties extends WarStackBaseLocaleProperties {
  static override properties: PropertyDeclarations = {
    viewportWidth: { type: Number, attribute: 'viewport-width' },
    inline: { converter: flag, reflect: true },
    fullWidth: { converter: flag, attribute: 'full-width', reflect: true },
    equalize: { reflect: true },
    minWidth: { attribute: 'min-width' },
    maxWidth: { attribute: 'max-width' },
    minHeight: { attribute: 'min-height' },
    maxHeight: { attribute: 'max-height' },
    grow: { converter: flag, reflect: true },
    overflow: { reflect: true },
    aspectRatio: { attribute: 'aspect-ratio' },
    align: { reflect: true },
    justify: { reflect: true },
    center: { converter: flag, reflect: true },
  };

  declare viewportWidth: number | null;
  declare inline: boolean;
  declare fullWidth: boolean;
  declare equalize: string;
  declare minWidth: string | null;
  declare maxWidth: string | null;
  declare minHeight: string | null;
  declare maxHeight: string | null;
  declare grow: boolean;
  declare overflow: string;
  declare aspectRatio: string | null;
  declare align: string;
  declare justify: string;
  declare center: boolean;

  constructor() {
    super();
    this.viewportWidth = null;
    this.inline = false;
    this.fullWidth = false;
    this.equalize = 'none';
    this.minWidth = null;
    this.maxWidth = null;
    this.minHeight = null;
    this.maxHeight = null;
    this.grow = false;
    this.overflow = 'visible';
    this.aspectRatio = null;
    this.align = 'stretch';
    this.justify = 'start';
    this.center = false;
  }
}
