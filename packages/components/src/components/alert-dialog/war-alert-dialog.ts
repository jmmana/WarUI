import { html, nothing } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { FocusRestoreController } from '../../controllers/focus-restore.js';
import { FocusTrapController } from '../../controllers/focus-trap.js';
import { alertDialogStyles } from './alert-dialog-styles.js';

const FOCUSABLE =
  'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';

/**
 * Modal confirmation that interrupts the user until they confirm or cancel.
 * @tag war-alert-dialog
 * @attr {boolean} open - Shows the dialog. The element updates it when the user closes.
 * @attr {boolean} default-open - Initial open state for uncontrolled use.
 * @attr {string} intent - `neutral | info | success | warning | danger`.
 * @attr {string} heading - Title and accessible name.
 * @attr {string} subtitle - Secondary title line.
 * @attr {string} description - Explanation announced with the dialog.
 * @attr {string} confirm-label - Defaults to `Confirm`.
 * @attr {string} cancel-label - Defaults to `Cancel`.
 * @attr {string} confirm-variant - `solid | outlined | ghost`.
 * @attr {string} cancel-variant - `solid | outlined | ghost`.
 * @attr {boolean} close-on-backdrop - Lets a backdrop click cancel. Off by default.
 * @attr {boolean} close-on-escape - Set `close-on-escape="false"` to ignore Escape.
 * @attr {string} initial-focus - `auto | cancel | confirm | content`. `auto` picks Cancel for warning and danger.
 * @attr {string} fallback-focus - Selector focused on close when the trigger is gone.
 * @attr {boolean} loading - Shows a spinner and locks the actions.
 * @attr {boolean} elevated - Uses the elevated surface.
 * @slot - Extra body content.
 * @slot title - Replaces the heading text.
 * @slot description - Replaces the description text.
 * @slot footer - Replaces the two built-in buttons.
 * @csspart backdrop - Dimmed layer.
 * @csspart panel - Dialog surface.
 * @csspart confirm - Confirm button.
 * @csspart cancel - Cancel button.
 * @fires war-open-change - Cancelable, before the dialog closes. Detail `{ open, reason }`.
 * @fires war-confirm - Cancelable, when Confirm is activated.
 * @fires war-cancel - The dialog was dismissed. Detail `{ reason }`.
 * @fires war-confirm-error - `confirmAction` threw or rejected; the dialog stays open.
 */
export class WarAlertDialog extends WarElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    intent: { type: String, reflect: true },
    heading: { type: String },
    subtitle: { type: String },
    description: { type: String },
    confirmLabel: { type: String, attribute: 'confirm-label' },
    cancelLabel: { type: String, attribute: 'cancel-label' },
    confirmVariant: { type: String, attribute: 'confirm-variant' },
    cancelVariant: { type: String, attribute: 'cancel-variant' },
    closeOnBackdrop: { type: Boolean, attribute: 'close-on-backdrop' },
    closeOnEscape: {
      attribute: 'close-on-escape',
      converter: (value: string | null) => value !== 'false',
    },
    initialFocus: { type: String, attribute: 'initial-focus' },
    fallbackFocus: { type: String, attribute: 'fallback-focus' },
    loading: { type: Boolean, reflect: true },
    elevated: { type: Boolean, reflect: true },
    confirmAction: { attribute: false },
  };
  static override styles = [WarElement.styles, alertDialogStyles];

  declare open: boolean;
  declare defaultOpen: boolean;
  declare intent: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
  declare heading: string;
  declare subtitle: string;
  declare description: string;
  declare confirmLabel: string;
  declare cancelLabel: string;
  declare confirmVariant: 'solid' | 'outlined' | 'ghost';
  declare cancelVariant: 'solid' | 'outlined' | 'ghost';
  declare closeOnBackdrop: boolean;
  declare closeOnEscape: boolean;
  declare initialFocus: 'auto' | 'cancel' | 'confirm' | 'content';
  declare fallbackFocus: string;
  declare loading: boolean;
  declare elevated: boolean;
  /** Runs on Confirm. While its promise is pending the dialog is locked. */
  declare confirmAction: (() => unknown) | undefined;

  private readonly restorer = new FocusRestoreController(this);
  private readonly trap = new FocusTrapController(this, () => [
    ...this.querySelectorAll<HTMLElement>(FOCUSABLE),
    ...(this.shadowRoot?.querySelectorAll<HTMLElement>('button') ?? []),
  ]);
  private shown = false;

  constructor() {
    super();
    this.open = false;
    this.defaultOpen = false;
    this.intent = 'neutral';
    this.heading = '';
    this.subtitle = '';
    this.description = '';
    this.confirmLabel = 'Confirm';
    this.cancelLabel = 'Cancel';
    this.confirmVariant = 'solid';
    this.cancelVariant = 'outlined';
    this.closeOnBackdrop = false;
    this.closeOnEscape = true;
    this.initialFocus = 'auto';
    this.fallbackFocus = '';
    this.loading = false;
    this.elevated = false;
    this.confirmAction = undefined;
    this.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !this.open || event.defaultPrevented)
        return;
      event.preventDefault();
      event.stopPropagation();
      if (this.closeOnEscape) this.cancel('escape');
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasUpdated && this.defaultOpen) this.open = true;
    else if (this.hasUpdated) this.requestUpdate();
  }

  override disconnectedCallback(): void {
    this.shown = false;
    super.disconnectedCallback();
  }

  protected override willUpdate(): void {
    // Capture the trigger before the dialog takes focus.
    if (this.open && !this.shown) this.restorer.capture();
  }

  protected override updated(): void {
    if (this.open === this.shown) return;
    this.shown = this.open;
    if (this.open) {
      this.initialTarget()?.focus();
      this.trap.activate();
    } else {
      this.trap.deactivate();
      this.loading = false;
      const root = this.getRootNode() as Document | ShadowRoot;
      this.restorer.restore(
        this.fallbackFocus
          ? (root.querySelector<HTMLElement>(this.fallbackFocus) ?? undefined)
          : undefined,
      );
    }
  }

  private initialTarget(): HTMLElement | null | undefined {
    const footer = this.querySelector('[slot=footer]');
    if (footer)
      return footer.matches(FOCUSABLE)
        ? (footer as HTMLElement)
        : footer.querySelector<HTMLElement>(FOCUSABLE);
    let target = this.initialFocus;
    if (target === 'content') {
      const first = this.querySelector<HTMLElement>(FOCUSABLE);
      if (first) return first;
    }
    if (target !== 'confirm' && target !== 'cancel')
      target =
        this.intent === 'danger' || this.intent === 'warning'
          ? 'cancel'
          : 'confirm';
    return this.shadowRoot?.querySelector<HTMLElement>(`[part=${target}]`);
  }

  private close(reason: 'confirm' | 'cancel' | 'escape' | 'backdrop'): void {
    if (this.emit('open-change', { open: false, reason }, { cancelable: true }))
      this.open = false;
  }

  private cancel(reason: 'cancel' | 'escape' | 'backdrop'): void {
    if (this.loading) return;
    this.close(reason);
    if (!this.open) this.emit('cancel', { reason });
  }

  /** Runs the confirm flow, as the Confirm button does. */
  async confirm(): Promise<void> {
    if (this.loading || !this.emit('confirm', null, { cancelable: true }))
      return;
    if (this.confirmAction) {
      this.loading = true;
      try {
        await this.confirmAction();
      } catch (error) {
        this.loading = false;
        this.emit('confirm-error', { error });
        return;
      }
      this.loading = false;
    }
    this.close('confirm');
  }

  override render() {
    if (!this.open) return nothing;
    return html`<div
      class="backdrop"
      part="backdrop"
      @click=${(event: Event) => {
        if (event.target === event.currentTarget && this.closeOnBackdrop)
          this.cancel('backdrop');
      }}
    >
      <div
        class="panel"
        part="panel"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="title"
        aria-describedby="description body"
        aria-busy=${this.loading ? 'true' : 'false'}
      >
        <h2 id="title"><slot name="title">${this.heading}</slot></h2>
        ${this.subtitle ? html`<p>${this.subtitle}</p>` : nothing}
        <p id="description">
          <slot name="description">${this.description}</slot>
        </p>
        <div id="body"><slot></slot></div>
        <slot name="footer"
          ><div class="actions">
            <button
              type="button"
              part="cancel"
              data-variant=${this.cancelVariant}
              aria-disabled=${this.loading ? 'true' : 'false'}
              @click=${() => this.cancel('cancel')}
            >
              ${this.cancelLabel}
            </button>
            <button
              type="button"
              part="confirm"
              data-variant=${this.confirmVariant}
              aria-disabled=${this.loading ? 'true' : 'false'}
              @click=${() => void this.confirm()}
            >
              ${
                this.loading
                  ? html`<span class="spinner" aria-hidden="true"></span>`
                  : nothing
              }
              ${this.confirmLabel}
            </button>
          </div></slot
        >
      </div>
    </div>`;
  }
}

defineWarElement('alert-dialog', WarAlertDialog);

declare global {
  interface HTMLElementTagNameMap {
    'war-alert-dialog': WarAlertDialog;
  }
}
