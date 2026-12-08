import { css, html, nothing } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { FocusRestoreController } from '../../controllers/focus-restore.js';
import { FocusTrapController } from '../../controllers/focus-trap.js';
import { lockScroll } from '../../controllers/overlay/scroll-lock.js';

export type WarModalReason =
  'api' | 'escape' | 'backdrop' | 'close-button' | 'action' | 'submit';

export interface WarModalOpenChangeDetail {
  open: boolean;
  reason: WarModalReason;
  returnValue: string;
}

const focusable =
  'button, a[href], input:not([type="hidden"]), select, textarea, [tabindex], [contenteditable="true"]';

/**
 * Modal dialog built on the native dialog element.
 *
 * @tag war-modal
 *
 * @slot - Body content.
 * @slot header - Extra header content.
 * @slot footer - Footer actions. An element with `data-war-close` closes the dialog.
 * @csspart dialog - Native dialog surface; `::part(dialog)::backdrop` styles the dimming.
 * @csspart header - Header region.
 * @csspart title - Title.
 * @csspart subtitle - Subtitle.
 * @csspart close - Close button.
 * @csspart body - Scrollable body.
 * @csspart footer - Footer region.
 * @fires {CustomEvent<WarModalOpenChangeDetail>} war-open-change - The user or the API asked to change the open state.
 * @fires {CustomEvent<WarModalOpenChangeDetail>} war-close-request - Cancelable; fired before a dismissal.
 */
export class WarModal extends WarElement {
  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: contents;
      }
      dialog {
        --_size: 32rem;
        width: var(--war-modal-width, var(--_size));
        max-width: calc(100vw - 2 * var(--war-space-md));
        max-height: calc(100dvh - 2 * var(--war-space-md));
        padding: 0;
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-lg);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        overflow: hidden;
      }
      dialog::backdrop {
        background: var(
          --war-modal-backdrop,
          color-mix(in srgb, var(--war-color-on-surface) 50%, transparent)
        );
      }
      dialog[data-size='sm'] {
        --_size: 24rem;
      }
      dialog[data-size='lg'] {
        --_size: 48rem;
      }
      dialog[data-size='xl'] {
        --_size: 64rem;
      }
      dialog[data-size='full'] {
        --_size: 100vw;
        height: 100dvh;
      }
      .panel {
        display: flex;
        flex-direction: column;
        max-height: calc(100dvh - 2 * var(--war-space-md));
        height: 100%;
      }
      header,
      .body,
      footer {
        padding: var(--war-space-md);
      }
      header {
        display: flex;
        gap: var(--war-space-sm);
        align-items: flex-start;
      }
      .titles {
        flex: 1;
        min-width: 0;
      }
      h2,
      p {
        margin: 0;
      }
      h2 {
        font-size: var(--war-font-size-lg);
      }
      p {
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface-muted);
      }
      header button {
        background: transparent;
        color: inherit;
        border: 0;
        border-radius: var(--war-radius-sm);
        min-width: 2rem;
        min-height: 2rem;
        cursor: pointer;
      }
      .body {
        flex: 1;
        overflow: auto;
      }
      footer {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-space-sm);
        justify-content: flex-end;
        border-top: 1px solid var(--war-color-border);
      }
      footer[data-layout='start'] {
        justify-content: flex-start;
      }
      footer[data-layout='between'] {
        justify-content: space-between;
      }
      footer[data-layout='stacked'] {
        flex-direction: column;
        align-items: stretch;
      }
      footer[hidden] {
        display: none;
      }
      @media (max-width: 40rem) {
        dialog {
          width: 100vw;
          max-width: 100vw;
          margin-block-end: 0;
          border-radius: var(--war-radius-lg) var(--war-radius-lg) 0 0;
        }
        footer {
          flex-direction: column;
          align-items: stretch;
        }
      }
    `,
  ];

  static override properties = {
    open: { type: Boolean, reflect: true },
    controlled: { type: Boolean },
    heading: { type: String },
    subtitle: { type: String },
    label: { type: String },
    kind: { type: String },
    size: { type: String },
    footerLayout: { type: String, attribute: 'footer-layout' },
    noEscape: { type: Boolean, attribute: 'no-escape' },
    noBackdropClose: { type: Boolean, attribute: 'no-backdrop-close' },
    hideClose: { type: Boolean, attribute: 'hide-close' },
    closeLabel: { type: String, attribute: 'close-label' },
    initialFocus: { type: String, attribute: 'initial-focus' },
    theme: { type: String },
  };

  /** Whether the dialog is shown. */
  declare open: boolean;
  /** The host application owns `open`; dismissals only emit `war-open-change`. */
  declare controlled: boolean;
  /** Visible title; names the dialog. */
  declare heading: string;
  /** Secondary text; describes the dialog. */
  declare subtitle: string;
  /** Accessible name when there is no visible title. */
  declare label: string;
  /** Dialog role preset. */
  declare kind: 'dialog' | 'alertdialog';
  /** Width preset. `--war-modal-width` overrides it. */
  declare size: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  /** Footer button arrangement. */
  declare footerLayout: 'end' | 'start' | 'between' | 'stacked';
  /** Do not dismiss with Escape. */
  declare noEscape: boolean;
  /** Do not dismiss with a backdrop click. */
  declare noBackdropClose: boolean;
  /** Hide the header close button. */
  declare hideClose: boolean;
  /** Accessible name of the close button. */
  declare closeLabel: string;
  /** CSS selector, inside the content, of the element focused on open. */
  declare initialFocus: string;
  /** Local theme. `auto` follows the page. */
  declare theme: 'light' | 'dark' | 'auto';
  declare private hasFooter: boolean;

  private readonly restorer = new FocusRestoreController(this);
  private readonly trap = new FocusTrapController(this, () => this.stops());
  private unlock?: () => void;
  private pressedBackdrop = false;

  constructor() {
    super();
    this.open = false;
    this.controlled = false;
    this.heading = '';
    this.subtitle = '';
    this.label = '';
    this.kind = 'dialog';
    this.size = 'md';
    this.footerLayout = 'end';
    this.noEscape = false;
    this.noBackdropClose = false;
    this.hideClose = false;
    this.closeLabel = 'Close';
    this.initialFocus = '';
    this.theme = 'auto';
    this.addEventListener('submit', this.onSubmit);
    this.addEventListener('click', this.onAction);
  }

  /** Opens the dialog. */
  show(): void {
    if (this.open) return;
    this.open = true;
    this.announce(true, 'api', '');
  }

  /** Closes the dialog without asking for confirmation. */
  close(returnValue = ''): void {
    if (!this.open) return;
    this.open = false;
    this.announce(false, 'api', returnValue);
  }

  private announce(
    open: boolean,
    reason: WarModalReason,
    returnValue: string,
  ): void {
    this.emit<WarModalOpenChangeDetail>('open-change', {
      open,
      reason,
      returnValue,
    });
  }

  private dismiss(reason: WarModalReason, returnValue = ''): void {
    if (!this.open) return;
    const detail = { open: false, reason, returnValue };
    if (!this.emit('close-request', detail, { cancelable: true })) return;
    if (!this.controlled) this.open = false;
    this.announce(false, reason, returnValue);
  }

  private get dialog(): HTMLDialogElement | null {
    return this.renderRoot.querySelector('dialog');
  }

  private stops(): HTMLElement[] {
    const found: HTMLElement[] = [];
    const visit = (node: Element): void => {
      if (node instanceof HTMLSlotElement) {
        for (const child of node.assignedElements({ flatten: true }))
          visit(child);
        return;
      }
      const delegates = node.shadowRoot?.delegatesFocus;
      if (node.matches(focusable) || delegates) found.push(node as HTMLElement);
      // Components such as war-button keep their control inside a shadow root.
      const inner = delegates ? undefined : node.shadowRoot;
      for (const child of (inner ?? node).children) visit(child);
    };
    const dialog = this.dialog;
    if (dialog) visit(dialog);
    return found;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.requestUpdate();
  }

  override disconnectedCallback(): void {
    this.hideDialog();
    super.disconnectedCallback();
  }

  protected override updated(): void {
    if (this.theme === 'light' || this.theme === 'dark')
      this.setAttribute('data-war-theme', this.theme);
    else this.removeAttribute('data-war-theme');
    if (this.open && !this.unlock) this.showDialog();
    else if (!this.open && this.unlock) this.hideDialog();
  }

  private showDialog(): void {
    const dialog = this.dialog;
    if (!dialog || !this.isConnected) return;
    this.restorer.capture();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    this.unlock = lockScroll(this.ownerDocument);
    const stops = this.stops();
    const target =
      (this.initialFocus
        ? this.querySelector<HTMLElement>(this.initialFocus)
        : null) ??
      this.querySelector<HTMLElement>('[autofocus]') ??
      stops.find((item) => item.getRootNode() !== this.shadowRoot) ??
      stops[0] ??
      dialog;
    target.focus();
    this.trap.activate();
  }

  private hideDialog(): void {
    if (!this.unlock) return;
    this.trap.deactivate();
    this.unlock();
    this.unlock = undefined;
    const dialog = this.dialog;
    if (dialog?.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
    this.restorer.restore();
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    if (!this.noEscape) this.dismiss('escape');
  };

  private readonly onCancel = (event: Event): void => {
    if (event.target !== this.dialog) return;
    event.preventDefault();
    if (!this.noEscape) this.dismiss('escape');
  };

  private readonly onNativeClose = (): void => {
    // The browser may force-close a dialog; put it back if the state says open.
    const dialog = this.dialog;
    if (this.open && this.unlock && dialog && !dialog.open) dialog.showModal();
  };

  private readonly onPointerDown = (event: Event): void => {
    this.pressedBackdrop = event.target === this.dialog;
  };

  private readonly onBackdropClick = (event: Event): void => {
    const outside = this.pressedBackdrop && event.target === this.dialog;
    this.pressedBackdrop = false;
    if (outside && !this.noBackdropClose) this.dismiss('backdrop');
  };

  private readonly onSubmit = (event: Event): void => {
    const form = event.target as HTMLFormElement;
    if (form.getAttribute('method') !== 'dialog' || event.defaultPrevented)
      return;
    event.preventDefault();
    const submitter = (event as SubmitEvent).submitter as
      HTMLButtonElement | null | undefined;
    this.dismiss('submit', submitter?.value ?? '');
  };

  private readonly onAction = (event: Event): void => {
    for (const node of event.composedPath()) {
      if (node === this) return;
      if (node instanceof Element && node.hasAttribute('data-war-close')) {
        this.dismiss('action', node.getAttribute('data-war-close') ?? '');
        return;
      }
    }
  };

  override render() {
    return html`<dialog
      part="dialog"
      tabindex="-1"
      data-size=${this.size}
      role=${this.kind}
      aria-modal="true"
      aria-labelledby=${this.heading ? 'title' : nothing}
      aria-label=${!this.heading && this.label ? this.label : nothing}
      aria-describedby=${
        this.subtitle
          ? 'subtitle'
          : this.kind === 'alertdialog'
            ? 'body'
            : nothing
      }
      @keydown=${this.onKeyDown}
      @cancel=${this.onCancel}
      @close=${this.onNativeClose}
      @pointerdown=${this.onPointerDown}
      @click=${this.onBackdropClick}
    >
      <div class="panel">
        <header part="header">
          <div class="titles">
            ${
              this.heading
                ? html`<h2 part="title" id="title">${this.heading}</h2>`
                : nothing
            }
            ${
              this.subtitle
                ? html`<p part="subtitle" id="subtitle">${this.subtitle}</p>`
                : nothing
            }
            <slot name="header"></slot>
          </div>
          ${
            this.hideClose
              ? nothing
              : html`<button
                  part="close"
                  type="button"
                  aria-label=${this.closeLabel}
                  @click=${() => this.dismiss('close-button')}
                >
                  <span aria-hidden="true">×</span>
                </button>`
          }
        </header>
        <div class="body" part="body" id="body"><slot></slot></div>
        <footer
          part="footer"
          data-layout=${this.footerLayout}
          ?hidden=${!this.querySelector(':scope > [slot="footer"]')}
        >
          <slot name="footer" @slotchange=${() => this.requestUpdate()}></slot>
        </footer>
      </div>
    </dialog>`;
  }
}

defineWarElement('modal', WarModal);

declare global {
  interface HTMLElementTagNameMap {
    'war-modal': WarModal;
  }
}
