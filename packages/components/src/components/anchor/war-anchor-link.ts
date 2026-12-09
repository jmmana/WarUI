import { html, LitElement } from 'lit';
import { defineWarElement } from '../../base/registration.js';

/**
 * Declares one entry of a `war-anchor` in markup.
 * @tag war-anchor-link
 * @slot - Label, or a plain link used until the parent upgrades.
 */
export class WarAnchorLink extends LitElement {
  static override properties = {
    href: { reflect: true },
    label: { reflect: true },
    icon: { reflect: true },
    badge: { reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  declare href: string;
  declare label: string;
  declare icon: string;
  declare badge: string;
  declare disabled: boolean;

  constructor() {
    super();
    Object.assign(this, {
      href: '',
      label: '',
      icon: '',
      badge: '',
      disabled: false,
    });
  }

  protected override updated(): void {
    this.dispatchEvent(
      new CustomEvent('war-anchor-link-change', { bubbles: true }),
    );
  }

  override render(): unknown {
    return html``;
  }
}

defineWarElement('anchor-link', WarAnchorLink);
