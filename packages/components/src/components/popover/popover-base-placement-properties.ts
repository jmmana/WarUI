import type { PropertyDeclarations } from 'lit';
import { arrow, flip, offset, shift, size } from '@floating-ui/dom';

import { BOOLEAN_DEFAULT_TRUE } from './popover-shared.js';

import type * as Theme from './features/theme.js';

import { type WarPopoverPlacement, type WarPopoverPoint, type WarPopoverRect } from './popover-types.js';
import { WarPopoverBaseContentProperties } from './popover-base-content-properties.js';

/** Open state, trigger, persistence, transition and placement properties of the popover. */
export abstract class WarPopoverBasePlacementProperties extends WarPopoverBaseContentProperties {
  static override properties: PropertyDeclarations = {
    open: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    controlled: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
    trigger: {},
    openDelay: { type: Number, attribute: 'open-delay' },
    closeDelay: { type: Number, attribute: 'close-delay' },
    pressDelay: { type: Number, attribute: 'press-delay' },
    anchor: {},
    anchorPoint: { attribute: false },
    anchorRect: { attribute: false },
    canOpen: { attribute: false },
    openOnLoad: { type: Boolean, attribute: 'open-on-load' },
    persistKey: { attribute: 'persist-key' },
    persistDays: { type: Number, attribute: 'persist-days' },
    transition: { reflect: true },
    duration: { type: Number },
    placement: { reflect: true },
    offset: { type: Number },
    alignOffset: { type: Number, attribute: 'align-offset' },
    flip: { converter: BOOLEAN_DEFAULT_TRUE },
    shift: { converter: BOOLEAN_DEFAULT_TRUE },
    collisionPadding: { type: Number, attribute: 'collision-padding' },
    arrow: { type: Boolean },
    arrowSize: { type: Number, attribute: 'arrow-size' },
    arrowStyle: { attribute: 'arrow-style' },
  };

  declare open: boolean;
  declare defaultOpen: boolean;
  declare controlled: boolean;
  declare disabled: boolean;
  /** Space separated: click, hover, focus, longpress, contextmenu, manual. */
    declare trigger: string;
  declare openDelay: number;
  declare closeDelay: number;
  declare pressDelay: number;
  /** Element, CSS selector, or `selection` to follow the selected text. */
    declare anchor: string | Element | undefined;
  declare anchorPoint: WarPopoverPoint | undefined;
  declare anchorRect: WarPopoverRect | undefined;
  /** Rule checked before opening; may be async. */
    declare canOpen: (() => boolean | Promise<boolean>) | undefined;
  declare openOnLoad: boolean;
  declare persistKey: string;
  declare persistDays: number;
  declare transition: 'fade' | 'scale' | 'slide' | 'none';
  declare duration: number;
  declare placement: WarPopoverPlacement;
  declare offset: number;
  declare alignOffset: number;
  declare flip: boolean;
  declare shift: boolean;
  declare collisionPadding: number;
  declare arrow: boolean;
  declare arrowSize: number;
  declare arrowStyle: 'point' | 'round' | 'bar' | 'dot';

  constructor() {
    super();
    Object.assign(this, {
      open: false,
      defaultOpen: false,
      controlled: false,
      disabled: false,
      trigger: 'click',
      openDelay: 200,
      closeDelay: 200,
      pressDelay: 500,
      openOnLoad: false,
      persistKey: '',
      persistDays: 0,
      transition: 'fade',
      duration: 150,
      placement: 'bottom',
      offset: 8,
      alignOffset: 0,
      flip: true,
      shift: true,
      collisionPadding: 8,
      arrow: false,
      arrowSize: 10,
      arrowStyle: 'point',
    } satisfies Partial<Record<string, unknown>>);
  }
}
