import type { PropertyDeclarations } from 'lit';

import { CardInteractionCorePropertiesBase } from './card-base-interaction-core-properties.js';

/** Declares the variant, elevation, selection, link, drag, action and formatting properties of the card. */
export class CardInteractionPropertiesBase extends CardInteractionCorePropertiesBase {
  static override properties: PropertyDeclarations = {
    longPressDelay: { type: Number, attribute: 'long-press-delay' },
    doubleActivateDelay: { type: Number, attribute: 'double-activate-delay' },
    focusRing: { attribute: 'focus-ring', reflect: true },
    contextActions: { attribute: false },
    primaryAction: { attribute: false },
    secondaryActions: { attribute: false },
    actionOrder: { attribute: 'action-order' },
    amount: {},
    currency: {},
    published: {},
    timeZone: { attribute: 'time-zone' },
    calendar: {},
    dateStyle: { attribute: 'date-style' },
    timeStyle: { attribute: 'time-style' },
    maxVisibleActions: { type: Number, attribute: 'max-visible-actions' },
    confirmDestructive: { type: Boolean, attribute: 'confirm-destructive' },
    confirmTimeout: { type: Number, attribute: 'confirm-timeout' },
    actionLoading: { attribute: false },
    actionDisabled: { attribute: false },
    actionShortcut: { attribute: false },
    shortcutHints: { type: Boolean, attribute: 'shortcut-hints' },
    busy: { type: Boolean, reflect: true },
    actionsDisabled: {
      type: Boolean,
      attribute: 'actions-disabled',
      reflect: true,
    },
    fullWidthAction: { type: Boolean, attribute: 'full-width-action' },
    actionResult: { attribute: false },
  };

  declare longPressDelay: number;

  declare doubleActivateDelay: number;

  declare focusRing: 'auto' | 'always';

  declare contextActions: Array<{
    id: string;
    label: string;
    disabled?: boolean;
  }>;

  declare primaryAction:
    | {
        id: string;
        label: string;
        icon?: string;
        iconOnly?: boolean;
        tooltip?: string;
        actionType?: 'button' | 'link' | 'toggle' | 'switch';
        href?: string;
        target?: '_self' | '_blank';
        destructive?: boolean;
        confirm?: boolean;
        confirmMessage?: string;
        pressed?: boolean;
        shortcut?: string;
        items?: Array<{ id: string; label: string; disabled?: boolean }>;
        successMessage?: string;
        errorMessage?: string;
      }
    | undefined;

  declare secondaryActions: Array<{
    id: string;
    label: string;
    icon?: string;
    iconOnly?: boolean;
    tooltip?: string;
    actionType?: 'button' | 'link' | 'toggle' | 'switch';
    href?: string;
    target?: '_self' | '_blank';
    destructive?: boolean;
    confirm?: boolean;
    confirmMessage?: string;
    pressed?: boolean;
    shortcut?: string;
    items?: Array<{ id: string; label: string; disabled?: boolean }>;
    successMessage?: string;
    errorMessage?: string;
  }>;

  declare actionOrder: string;

  declare amount: string;

  declare currency: string;

  declare published: string;

  declare timeZone: string;

  declare calendar: string;

  declare dateStyle: string;

  declare timeStyle: string;

  declare maxVisibleActions: number;

  declare confirmDestructive: boolean;

  declare confirmTimeout: number;

  declare actionLoading: string[];

  declare actionDisabled: string[];

  declare actionShortcut: Record<string, string>;

  declare shortcutHints: boolean;

  declare busy: boolean;

  declare actionsDisabled: boolean;

  declare fullWidthAction: boolean;

  declare actionResult:
    | {
        status: 'success' | 'error';
        message: string;
        duration?: number;
        locked?: boolean;
      }
    | undefined;

  constructor() {
    super();
    this.longPressDelay = 500;
    this.doubleActivateDelay = 0;
    this.focusRing = 'auto';
    this.contextActions = [];
    this.primaryAction = undefined;
    this.secondaryActions = [];
    this.actionOrder = '';
    this.amount = '';
    this.currency = '';
    this.published = '';
    this.timeZone = '';
    this.calendar = '';
    this.dateStyle = '';
    this.timeStyle = '';
    this.maxVisibleActions = 0;
    this.confirmDestructive = false;
    this.confirmTimeout = 0;
    this.actionLoading = [];
    this.actionDisabled = [];
    this.actionShortcut = {};
    this.shortcutHints = false;
    this.busy = false;
    this.actionsDisabled = false;
    this.fullWidthAction = false;
    this.actionResult = undefined;
  }

}
