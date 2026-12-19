import type { PropertyDeclarations } from 'lit';
import { size } from '@floating-ui/dom';

import { lockScroll } from '../../controllers/overlay/scroll-lock.js';

import { BOOLEAN_DEFAULT_TRUE } from './popover-shared.js';

import type * as Theme from './features/theme.js';

import { type WarPopoverReason, type WarPopoverPattern, type WarPopoverSize, type WarPopoverAnnounce, type WarPopoverItem, type WarPopoverAction } from './popover-types.js';
import { WarPopoverBaseAppearanceProperties } from './popover-base-appearance-properties.js';

/** Pattern, focus, dismissal, modal and announcement properties of the popover. */
export abstract class WarPopoverBaseInteractionProperties extends WarPopoverBaseAppearanceProperties {
  static override properties: PropertyDeclarations = {
    pattern: {},
    items: { attribute: false },
    actions: { attribute: false },
    media: {},
    mediaAlt: { attribute: 'media-alt' },
    size: { reflect: true },
    density: { reflect: true },
    closable: { type: Boolean },
    closeOnOutside: {
      converter: BOOLEAN_DEFAULT_TRUE,
      attribute: 'close-on-outside',
    },
    closeOnEscape: { converter: BOOLEAN_DEFAULT_TRUE, attribute: 'close-on-escape' },
    autoFocus: { type: Boolean, attribute: 'auto-focus' },
    returnFocus: { converter: BOOLEAN_DEFAULT_TRUE, attribute: 'return-focus' },
    modal: { type: Boolean, reflect: true },
    trapFocus: { type: Boolean, attribute: 'trap-focus' },
    tabInto: { type: Boolean, attribute: 'tab-into' },
    keymap: { attribute: false },
    hoverBridge: { converter: BOOLEAN_DEFAULT_TRUE, attribute: 'hover-bridge' },
    guard: { attribute: false },
    swipeToClose: { type: Boolean, attribute: 'swipe-to-close' },
    lockScroll: { type: Boolean, attribute: 'lock-scroll' },
    backdrop: { type: Boolean },
    spotlight: { type: Boolean },
    announce: {},
  };

  declare pattern: WarPopoverPattern;
  declare items: readonly WarPopoverItem[] | undefined;
  declare actions: readonly WarPopoverAction[] | undefined;
  declare media: string;
  declare mediaAlt: string;
  declare size: WarPopoverSize;
  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;
  declare closable: boolean;
  declare closeOnOutside: boolean;
  declare closeOnEscape: boolean;
  declare autoFocus: boolean;
  declare returnFocus: boolean;
  declare modal: boolean;
  declare trapFocus: boolean;
  /** Tab from the anchor moves into a non-modal panel. */
    declare tabInto: boolean;
  /** Extra keys handled while the popover is open. */
    declare keymap: Record<string, () => unknown> | undefined;
  declare hoverBridge: boolean;
  declare guard:
      ((reason: WarPopoverReason) => boolean | Promise<boolean>) | undefined;
  declare swipeToClose: boolean;
  declare lockScroll: boolean;
  declare backdrop: boolean;
  declare spotlight: boolean;
  declare announce: WarPopoverAnnounce;

  constructor() {
    super();
    Object.assign(this, {
      pattern: 'none',
      media: '',
      mediaAlt: '',
      size: 'md',
      closable: false,
      closeOnOutside: true,
      closeOnEscape: true,
      autoFocus: false,
      returnFocus: true,
      modal: false,
      trapFocus: false,
      tabInto: false,
      hoverBridge: true,
      swipeToClose: false,
      lockScroll: false,
      backdrop: false,
      spotlight: false,
      announce: 'off',
    } satisfies Partial<Record<string, unknown>>);
  }
}
