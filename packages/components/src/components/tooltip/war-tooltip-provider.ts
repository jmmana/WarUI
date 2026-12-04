import { css, html, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

/**
 * Supplies live defaults to descendant tooltips.
 * @tag war-tooltip-provider
 * @slot - Tooltips and the rest of the region.
 */
export class WarTooltipProvider extends WarElement {
  static override properties = {
    defaults: { type: Object },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: contents;
      }
    `,
  ];

  /** Assign a new object to update the open delay, close delay, placement or style. */
  declare defaults: {
    openDelay?: number;
    closeDelay?: number;
    placement?: string;
    maxWidth?: string | number;
    background?: string;
    color?: string;
  };

  #subscribers = new Set<() => void>();

  constructor() {
    super();
    this.defaults = {};
  }

  /** Observe replacement defaults for an associated tooltip. */
  subscribe(callback: () => void): () => void {
    this.#subscribers.add(callback);
    return () => {
      this.#subscribers.delete(callback);
    };
  }

  protected override updated(changes: PropertyValues<this>): void {
    if (changes.has('defaults'))
      for (const callback of this.#subscribers) callback();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const callback of this.#subscribers) callback();
  }

  override render() {
    return html`<slot></slot>`;
  }
}

defineWarElement('tooltip-provider', WarTooltipProvider);

declare global {
  interface HTMLElementTagNameMap {
    'war-tooltip-provider': WarTooltipProvider;
  }
}
