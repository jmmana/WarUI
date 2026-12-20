import type { PropertyDeclarations } from 'lit';
import { text } from './button-group-slot-content.js';
import { ButtonGroupSelectionPropertiesBase } from './button-group-base-selection-properties.js';

/** Declares the tooltip, badge, confirm, undo, repeat and action handler properties of the button group. */
export class ButtonGroupActionPropertiesBase extends ButtonGroupSelectionPropertiesBase {
  static override properties: PropertyDeclarations = {
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    badgeMax: { type: Number, attribute: 'badge-max' },
    badgePosition: { attribute: 'badge-position', reflect: true },
    labelOverflow: { attribute: 'label-overflow', reflect: true },
    confirmMode: { attribute: 'confirm-mode', reflect: true },
    actionTimeout: { type: Number, attribute: 'action-timeout' },
    repeatDelay: { type: Number, attribute: 'repeat-delay' },
    repeatInterval: { type: Number, attribute: 'repeat-interval' },
    undoDuration: { type: Number, attribute: 'undo-duration' },
    actionHandler: { attribute: false },
    tip: { state: true },
    confirming: { state: true },
    undoing: { state: true },
    selected: { state: true },
    feedback: { state: true },
    menuLabel: { attribute: 'menu-label' },
    overflowLabel: { attribute: 'overflow-label' },
  };

  declare tooltipDelay: number;

  declare badgeMax: number;

  declare badgePosition: 'end' | 'top-end' | 'top-start';

  declare labelOverflow: 'none' | 'ellipsis' | 'wrap';

  declare confirmMode: 'inline' | 'popover';

  declare actionTimeout: number;

  declare repeatDelay: number;

  declare repeatInterval: number;

  declare undoDuration: number;

  declare actionHandler:
    ((detail: { value: unknown; index: number; button: HTMLElement; signal: AbortSignal }) => unknown) | undefined;

  declare protected tip: { text: string; x: number; y: number } | null;

  declare protected confirming: {
    button: HTMLElement;
    message: string;
    accept: string;
  } | null;

  declare protected undoing: { button: HTMLElement; message: string } | null;

  declare protected selected: unknown[];

  declare protected feedback: string;

  declare menuLabel: string | undefined;

  declare overflowLabel: string | undefined;

  constructor() {
    super();
    this.tooltipDelay = 500;
    this.badgeMax = 99;
    this.badgePosition = 'end';
    this.labelOverflow = 'none';
    this.confirmMode = 'inline';
    this.actionTimeout = 0;
    this.repeatDelay = 500;
    this.repeatInterval = 100;
    this.undoDuration = 5000;
    this.tip = null;
    this.confirming = null;
    this.undoing = null;
    this.selected = [];
    this.feedback = '';
  }
}
