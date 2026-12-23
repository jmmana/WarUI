import type { PropertyDeclarations } from 'lit';

import { WarKitElement } from '../../base/war-kit-element.js';

import { WarMegaMenuBaseLinkProperties } from './mega-menu-base-link-properties.js';

/** Bar style, sizing, collapse and search layout properties of the mega menu. */
export abstract class WarMegaMenuBaseLayoutProperties extends WarMegaMenuBaseLinkProperties {
  static override properties: typeof WarKitElement.properties & PropertyDeclarations = {
    ...WarKitElement.properties,
    sticky: { reflect: true },
    orientation: { reflect: true },
    barStyle: { attribute: 'bar-style' },
    variant: { reflect: true },
    width: {},
    columns: { type: Number },
    collapseBelow: { type: Number, attribute: 'collapse-below' },
    mobileMode: { attribute: 'mobile-mode' },
    overflow: {},
    searchable: { type: Boolean },
  };

  declare sticky: 'none' | 'sticky' | 'hide-on-scroll';
  declare orientation: 'horizontal' | 'vertical';
  declare barStyle: 'plain' | 'underline' | 'pills';
  declare variant: 'solid' | 'overlay';
  declare width: 'contained' | 'full';
  declare columns: number;
  declare collapseBelow: number;
  declare mobileMode: 'accordion' | 'drilldown' | 'drawer' | 'bottom';
  declare overflow: 'none' | 'more';
  declare searchable: boolean;

  constructor() {
    super();
    this.sticky = 'none';
    this.orientation = 'horizontal';
    this.barStyle = 'plain';
    this.variant = 'solid';
    this.width = 'contained';
    this.columns = 3;
    this.collapseBelow = 0;
    this.mobileMode = 'accordion';
    this.overflow = 'none';
    this.searchable = false;
  }
}
