import type { PropertyDeclarations } from 'lit';

import { WarKitElement } from '../../base/war-kit-element.js';

/** Skip target, roving, focus return, safe-area, overflow-count and fallback properties of the mega menu. */
export abstract class WarMegaMenuBaseKeyboardProperties extends WarKitElement {
  static override properties: typeof WarKitElement.properties & PropertyDeclarations = {
    ...WarKitElement.properties,
    skipTarget: { attribute: 'skip-target' },
    roving: { type: Boolean },
    focusReturn: { type: Boolean, attribute: 'focus-return' },
    safeAreas: { type: Boolean, attribute: 'safe-areas', reflect: true },
    moreItems: { type: Number, attribute: 'more-items' },
    fallback: { type: Boolean, reflect: true },
    printLayout: { type: Boolean, attribute: 'print-layout', reflect: true },
    now: { attribute: false },
  };

  declare skipTarget: string;
  declare roving: boolean;
  declare focusReturn: boolean;
  declare safeAreas: boolean;
  declare moreItems: number;
  declare fallback: boolean;
  declare printLayout: boolean;
  declare now: (() => number) | null;

  constructor() {
    super();
    this.moreItems = 4;
    this.fallback = false;
    this.printLayout = false;
    this.skipTarget = '';
    this.roving = true;
    this.focusReturn = true;
    this.safeAreas = false;
    this.now = null;
  }
}
