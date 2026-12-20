import type { PropertyDeclarations } from 'lit';

import { WarElement } from '../../base/war-element.js';

import { flag } from './stack-shared.js';

import { type DividerBox } from './stack-types.js';

/** Theme, density, padding, surface, border, divider inset and variant properties of the stack. */
export abstract class WarStackBaseVariantProperties extends WarElement {
  static override properties: PropertyDeclarations = {
    density: { reflect: true },
    padding: { reflect: true },
    paddingInline: { attribute: 'padding-inline', reflect: true },
    paddingBlock: { attribute: 'padding-block', reflect: true },
    surface: { converter: flag, reflect: true },
    bordered: { converter: flag, reflect: true },
    rounded: { reflect: true },
    unstyled: { converter: flag, reflect: true },
    dividerInset: { attribute: 'divider-inset', reflect: true },
    hideDividerOnWrap: {
      converter: flag,
      attribute: 'hide-divider-on-wrap',
      reflect: true,
    },
    variant: { reflect: true },
    dividerBoxes: { state: true },
    windowWidth: { state: true },
    containerWidth: { state: true },
    itemCount: { state: true },
  };

  declare density: string | null;
  declare padding: string | number | null;
  declare paddingInline: string | number | null;
  declare paddingBlock: string | number | null;
  declare surface: boolean;
  declare bordered: boolean;
  declare rounded: string | null;
  declare unstyled: boolean;
  declare dividerInset: string;
  declare hideDividerOnWrap: boolean;
  declare variant: string;
  declare private dividerBoxes: DividerBox[];
  declare private windowWidth: number;
  declare private containerWidth: number | null;
  declare private itemCount: number;

  constructor() {
    super();
    this.density = null;
    this.padding = null;
    this.paddingInline = null;
    this.paddingBlock = null;
    this.surface = false;
    this.bordered = false;
    this.rounded = null;
    this.unstyled = false;
    this.dividerInset = 'none';
    this.hideDividerOnWrap = false;
    this.variant = 'plain';
    this.dividerBoxes = [];
    this.windowWidth = 0;
    this.containerWidth = null;
    this.itemCount = 0;
  }
}
