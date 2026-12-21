import type { PropertyDeclarations } from 'lit';

import { type WarComboBoxMiddleware, type WarComboBoxStateReducer } from './combo-extend.js';

import type { WarComboBoxColumn, WarComboBoxRow } from './combo-box-types.js';
import { field } from './combo-box-values.js';
import { ComboBoxPopupProperties } from './combo-box-base-popup-properties.js';

/** Validation, state and popup properties of the combo box. */
export abstract class ComboBoxValidationProperties extends ComboBoxPopupProperties {
  static override properties: PropertyDeclarations = {
    noFlip: { type: Boolean, attribute: 'no-flip' },
    noShift: { type: Boolean, attribute: 'no-shift' },
    boundary: { attribute: false },
    closeWhenHidden: { type: Boolean, attribute: 'close-when-hidden' },
    popupWidth: { attribute: 'popup-width' },
    popupMaxHeight: { type: Number, attribute: 'popup-max-height' },
    strategy: { reflect: true },
    animated: { type: Boolean, reflect: true },
    mobileMode: { attribute: 'mobile-mode' },
    mobileBreakpoint: { type: Number, attribute: 'mobile-breakpoint' },
    itemTemplate: { attribute: false },
    groupTemplate: { attribute: false },
    headerTemplate: { attribute: false },
    footerTemplate: { attribute: false },
    emptyTemplate: { attribute: false },
    valueTemplate: { attribute: false },
    columns: { attribute: false },
    iconField: { attribute: 'icon-field' },
    avatarField: { attribute: 'avatar-field' },
    badgeField: { attribute: 'badge-field' },
    separatorField: { attribute: 'separator-field' },
    readonlyField: { attribute: 'readonly-field' },
    stickyGroups: { type: Boolean, attribute: 'sticky-groups', reflect: true },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    selectableGroups: { type: Boolean, attribute: 'selectable-groups' },
    stateReducer: { attribute: false },
    middleware: { attribute: false },
  };

  declare noFlip: boolean;
  declare noShift: boolean;
  /** Element the list must stay inside; the viewport by default. */
    declare boundary: Element | undefined;
  declare closeWhenHidden: boolean;
  /** `anchor`, `auto` or any CSS width. */
    declare popupWidth: string;
  declare popupMaxHeight: number;
  /** `inline`, `fixed` or `top-layer`. */
    declare strategy: 'inline' | 'fixed' | 'top-layer';
  declare animated: boolean;
  declare mobileMode: 'popup' | 'fullscreen' | 'sheet';
  declare mobileBreakpoint: number;
  declare itemTemplate:
      ((item: unknown, row: WarComboBoxRow) => unknown) | undefined;
  declare groupTemplate:
      ((group: string, count: number) => unknown) | undefined;
  declare headerTemplate: ((count: number) => unknown) | undefined;
  declare footerTemplate: ((count: number) => unknown) | undefined;
  declare emptyTemplate: ((query: string) => unknown) | undefined;
  declare valueTemplate: ((item: unknown) => unknown) | undefined;
  declare columns: readonly WarComboBoxColumn[] | undefined;
  /** Intercepts every state transition and returns the changes to apply. */
    declare stateReducer: WarComboBoxStateReducer | undefined;
  /** `(ctx, next)` functions that wrap filter, select, open and create. */
    declare middleware: readonly WarComboBoxMiddleware[];
  declare iconField: string | undefined;
  declare avatarField: string | undefined;
  declare badgeField: string | undefined;
  declare separatorField: string | undefined;
  declare readonlyField: string | undefined;
  declare stickyGroups: boolean;
  declare collapsibleGroups: boolean;
  declare selectableGroups: boolean;

  constructor() {
    super();
    this.noFlip = false;
    this.noShift = false;
    this.boundary = undefined;
    this.closeWhenHidden = false;
    this.popupWidth = 'anchor';
    this.popupMaxHeight = 0;
    this.strategy = 'inline';
    this.animated = false;
    this.mobileMode = 'popup';
    this.mobileBreakpoint = 600;
    this.itemTemplate = undefined;
    this.groupTemplate = undefined;
    this.headerTemplate = undefined;
    this.footerTemplate = undefined;
    this.emptyTemplate = undefined;
    this.valueTemplate = undefined;
    this.columns = undefined;
    this.stateReducer = undefined;
    this.middleware = [];
    this.iconField = undefined;
    this.avatarField = undefined;
    this.badgeField = undefined;
    this.separatorField = undefined;
    this.readonlyField = undefined;
    this.stickyGroups = false;
    this.collapsibleGroups = false;
    this.selectableGroups = false;
  }
}
