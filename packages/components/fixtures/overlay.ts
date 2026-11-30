import { css, html } from 'lit';
import {
  defineWarElement,
  OverlayController,
  WarElement,
} from '../dist/index.js';

class OverlayFixture extends WarElement {
  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }

      #parent-trigger {
        position: fixed;
        inset-inline-start: var(--war-space-lg);
        inset-block-end: var(--war-space-xs);
      }

      section {
        padding: var(--war-space-md);
        background: var(--war-color-surface);
        border: var(--war-border-width) solid var(--war-color-border);
        max-inline-size: var(--war-overlay-available-width);
        max-block-size: var(--war-overlay-available-height);
      }
    `,
  ];

  private getElement(id: string): HTMLElement | undefined {
    return this.renderRoot.querySelector<HTMLElement>(`#${id}`) ?? undefined;
  }

  private readonly parentOverlay = new OverlayController(this, {
    mode: 'popover',
    panel: () => this.getElement('parent'),
    anchor: () => this.getElement('parent-trigger'),
  });

  private readonly childOverlay = new OverlayController(this, {
    mode: 'popover',
    panel: () => this.getElement('child'),
    anchor: () => this.getElement('child-trigger'),
    placement: 'right-start',
  });

  override render() {
    return html`
      <button id="parent-trigger" @click=${() => this.parentOverlay.open()}>
        Open parent
      </button>
      <section id="parent" aria-label="Parent overlay" hidden>
        <button id="child-trigger" @click=${() => this.childOverlay.open()}>
          Open child
        </button>
      </section>
      <section id="child" aria-label="Child overlay" hidden>
        Child overlay
      </section>
    `;
  }
}

defineWarElement('overlay-fixture', OverlayFixture);
