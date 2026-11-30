import { html } from 'lit';
import {
  defineWarElement,
  FocusRestoreController,
  FocusTrapController,
  RovingTabindexController,
  WarElement,
} from '../dist/index.js';

class FocusFixture extends WarElement {
  constructor() {
    super();
    new RovingTabindexController(this, {
      items: () =>
        Array.from(
          this.renderRoot.querySelectorAll<HTMLButtonElement>('[data-roving]'),
        ),
      wrap: true,
    });
  }

  private readonly restoreFocus = new FocusRestoreController(this);
  private readonly trap = new FocusTrapController(this, () =>
    Array.from(
      this.renderRoot.querySelectorAll<HTMLButtonElement>('[data-trap]'),
    ),
  );

  private openTrap(): void {
    this.restoreFocus.capture();
    this.renderRoot.querySelector('[data-zone]')?.removeAttribute('hidden');
    this.trap.activate();
  }

  private closeTrap(): void {
    this.trap.deactivate();
    this.renderRoot.querySelector('[data-zone]')?.setAttribute('hidden', '');
    this.restoreFocus.restore();
  }

  override render() {
    return html`
      <div role="toolbar" aria-label="Roving focus">
        <button data-roving>First</button>
        <button data-roving disabled>Unavailable</button>
        <button data-roving>Last</button>
      </div>
      <button @click=${this.openTrap}>Open trap</button>
      <div data-zone hidden>
        <button data-trap>Inside</button>
        <button data-trap @click=${this.closeTrap}>Close trap</button>
      </div>
    `;
  }
}

defineWarElement('focus-fixture', FocusFixture);
