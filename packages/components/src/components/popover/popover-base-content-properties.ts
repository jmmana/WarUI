import type { PropertyDeclarations } from 'lit';
import '@floating-ui/dom';

import { type WarPopoverFormatters } from './popover-format.js';

import { BOOLEAN_DEFAULT_TRUE } from './popover-shared.js';


import { type WarPopoverDock } from './popover-types.js';
import { WarPopoverBaseInteractionProperties } from './popover-base-interaction-properties.js';

/** Sizing, scroll, grouping, heading and lazy content properties of the popover. */
export abstract class WarPopoverBaseContentProperties extends WarPopoverBaseInteractionProperties {
  static override properties: PropertyDeclarations = {
    matchWidth: { type: Boolean, attribute: 'match-width' },
    maxHeight: { type: Number, attribute: 'max-height' },
    maxWidth: { type: Number, attribute: 'max-width' },
    closeOnScroll: { type: Boolean, attribute: 'close-on-scroll' },
    followScroll: { converter: BOOLEAN_DEFAULT_TRUE, attribute: 'follow-scroll' },
    hideWhenDetached: { type: Boolean, attribute: 'hide-when-detached' },
    zIndex: { type: Number, attribute: 'z-index' },
    group: {},
    skipDelay: { type: Number, attribute: 'skip-delay' },
    movable: { type: Boolean },
    dock: {},
    sheetBelow: { type: Number, attribute: 'sheet-below' },
    heading: {},
    content: {},
    contentHtml: { attribute: false },
    template: { attribute: false },
    data: { attribute: false },
    loadContent: { attribute: false },
    cache: { converter: BOOLEAN_DEFAULT_TRUE },
    loading: { type: Boolean },
    error: {},
  };

  declare matchWidth: boolean;
  declare maxHeight: number;
  declare maxWidth: number;
  declare closeOnScroll: boolean;
  declare followScroll: boolean;
  declare hideWhenDetached: boolean;
  declare zIndex: number;
  declare group: string;
  declare skipDelay: number;
  declare movable: boolean;
  declare dock: WarPopoverDock;
  declare sheetBelow: number;
  declare heading: string;
  declare content: string;
  /** Markup that is sanitised before it is shown. */
    declare contentHtml: string;
  declare template:
      ((data: unknown, format: WarPopoverFormatters) => unknown) | undefined;
  declare data: unknown;
  declare loadContent:
      | ((signal: AbortSignal, format: WarPopoverFormatters) => Promise<unknown>)
      | undefined;
  declare cache: boolean;
  declare loading: boolean;
  declare error: string;

  /** Sets the content and positioning properties to their defaults. */
  constructor() {
    super();
    Object.assign(this, {
      matchWidth: false,
      maxHeight: 0,
      maxWidth: 0,
      closeOnScroll: false,
      followScroll: true,
      hideWhenDetached: false,
      zIndex: 0,
      group: '',
      skipDelay: 300,
      movable: false,
      dock: 'none',
      sheetBelow: 0,
      heading: '',
      content: '',
      contentHtml: '',
      cache: true,
      loading: false,
      error: '',
    } satisfies Partial<Record<string, unknown>>);
  }
}
