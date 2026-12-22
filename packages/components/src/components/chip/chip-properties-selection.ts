import type { PropertyDeclarations } from 'lit';

import { DEFAULT_REMOVE_KEYS } from './chip-constants.js';
import type { WarChipShape, WarChipStatus } from './chip-types.js';

import { WarChipAccessibilityProperties } from './chip-properties-accessibility.js';

/** Declares the selection, removal, pin and menu properties of the chip. */
export abstract class WarChipSelectionProperties extends WarChipAccessibilityProperties {
  static override properties: PropertyDeclarations = {
    selectable: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    name: { reflect: true },
    value: { reflect: true },
    status: { reflect: true },
    invalid: { type: Boolean, reflect: true },
    pattern: { reflect: true },
    removeLabel: { attribute: 'remove-label' },
    removable: { type: Boolean, reflect: true },
    removeKeys: {
      attribute: 'remove-keys',
      converter: {
        fromAttribute: (text: string | null): string[] =>
          text ? text.split(',').map((key) => key.trim()) : [],
      },
    },
    undoWindow: { type: Number, reflect: true, attribute: 'undo-window' },
    undoLabel: { attribute: 'undo-label' },
    removedLabel: { attribute: 'removed-label' },
    error: { reflect: true },
    pendingRemoval: { state: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    reason: { reflect: true },
    shape: { reflect: true },
    data: { attribute: false },
    disableEmpty: { type: Boolean, attribute: 'disable-empty', reflect: true },
    pinnable: { type: Boolean, reflect: true },
    pinned: { type: Boolean, reflect: true },
    pinLabel: { attribute: 'pin-label' },
    unpinLabel: { attribute: 'unpin-label' },
    menu: { type: Boolean, reflect: true },
    menuLabel: { attribute: 'menu-label' },
  };

  declare selectable: boolean;
  declare selected: boolean;
  declare required: boolean;
  declare name: string;
  declare value: string;
  declare status: WarChipStatus | undefined;
  declare invalid: boolean;
  declare pattern: string | undefined;
  declare removeLabel: string | undefined;
  declare removable: boolean;
  declare removeKeys: string[];
  declare undoWindow: number;
  declare undoLabel: string;
  declare removedLabel: string;
  declare error: string | undefined;
  declare protected pendingRemoval: boolean;
  declare disabled: boolean;
  declare readonly: boolean;
  declare reason: string | undefined;
  declare shape: WarChipShape;
  declare data: unknown;
  declare disableEmpty: boolean;
  declare pinnable: boolean;
  declare pinned: boolean;
  declare pinLabel: string;
  declare unpinLabel: string;
  declare menu: boolean;
  declare menuLabel: string;

  constructor() {
    super();
    this.selectable = false;
    this.selected = false;
    this.required = false;
    this.name = '';
    this.value = '';
    this.invalid = false;
    this.removable = false;
    this.removeKeys = [...DEFAULT_REMOVE_KEYS];
    this.undoWindow = 0;
    this.undoLabel = 'Undo';
    this.removedLabel = 'removed';
    this.pendingRemoval = false;
    this.disabled = false;
    this.readonly = false;
    this.shape = 'rounded';
    this.disableEmpty = false;
    this.pinnable = false;
    this.pinned = false;
    this.pinLabel = 'Pin';
    this.unpinLabel = 'Unpin';
    this.menu = false;
    this.menuLabel = 'Actions';
  }
}
