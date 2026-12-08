import { css, type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

/**
 * Declarative menu entry: write it inside a menu button instead of passing
 * `items`. It draws nothing itself; the parent renders the entry.
 * @tag war-menu-item
 * @slot - Text of the entry when `label` is not set.
 */
export class WarMenuItem extends WarElement {
  static override properties = {
    itemId: { attribute: 'item-id' },
    label: {},
    icon: {},
    shortcut: {},
    description: {},
    badge: {},
    disabled: { type: Boolean, reflect: true },
    destructive: { type: Boolean, reflect: true },
    confirmMessage: { attribute: 'confirm-message' },
  };

  static override styles: CSSResultGroup = css`
    :host {
      display: none;
    }
  `;

  /** Identifier reported by `war-select`; the label when empty. */
  declare itemId: string;
  declare label: string;
  declare icon: string;
  declare shortcut: string;
  declare description: string;
  declare badge: string;
  declare disabled: boolean;
  declare destructive: boolean;
  declare confirmMessage: string;

  constructor() {
    super();
    Object.assign(this, {
      itemId: '',
      label: '',
      icon: '',
      shortcut: '',
      description: '',
      badge: '',
      disabled: false,
      destructive: false,
      confirmMessage: '',
    });
  }

  protected override updated(): void {
    this.emit('menu-item-change', undefined);
  }
}

defineWarElement('menu-item', WarMenuItem);
