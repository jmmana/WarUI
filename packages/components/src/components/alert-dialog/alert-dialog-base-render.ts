import { html, nothing } from 'lit';
import type { WarAlertDialogLabels } from './alert-dialog-i18n.js';
import { icons } from './alert-dialog-icons.js';
import { getAlertDialogHost } from './alert-dialog-host.js';
import { AlertDialogBaseHandlers } from './alert-dialog-base-handlers.js';

/** Description, actions and modal templates of the alert dialog. */
/** Resolve the heading and description from outside references, the step or the host. */
function resolveModalTexts(host: ReturnType<typeof getAlertDialogHost>) {
  const step = host.steps[host.step];
  return {
    heading: host.getOutside(host.labelledBy) || step?.heading || host.heading,
    description:
      host.getOutside(host.describedBy) || step?.description || host.description,
  };
}

/** Join the subtitle and the description, filling the subject placeholder. */
function formatDialogDescription(
  host: ReturnType<typeof getAlertDialogHost>,
  description: string,
): string {
  return [host.subtitle, description.replace('{subject}', host.subject)]
    .filter(Boolean)
    .join(' ');
}

export abstract class AlertDialogBaseRender extends AlertDialogBaseHandlers {
  private renderDescription(text: string) {
    const host = getAlertDialogHost(this);
    if (!host.subject || !text.includes('{subject}')) return text;
    const [before, ...after] = text.split('{subject}');
    return html`${before}<bdi>${host.subject}</bdi>${after.join('{subject}')}`;
  }

  private renderActions(text: WarAlertDialogLabels) {
    const host = getAlertDialogHost(this);
    return html`<div
      class="actions"
      part="actions"
      slot="footer"
      data-war-group
    >
      <slot name="footer-start"></slot>
      ${host.isSlotted('footer')
        ? html`<slot name="footer"></slot>`
        : html`${this.renderFeature('coordination', text)}${this.renderCancelButtons(text)}${this.renderConfirmButton(text)}`}
    </div>`;
  }

  /** Cancel and secondary buttons of the footer. */
  private renderCancelButtons(text: WarAlertDialogLabels) {
    const host = getAlertDialogHost(this);
    return html`<button
        type="button"
        part="cancel"
        ?hidden=${host.hideCancel}
        data-variant=${host.cancelVariant}
        aria-disabled=${host.loading || host.cancelDisabled}
        @click=${() => host.handleCancel('cancel')}
      >
        ${host.cancelLabel || text.cancel}
      </button>
      ${host.secondaryLabel
        ? html`<button
            type="button"
            part="secondary"
            data-variant="outlined"
            aria-disabled=${host.loading}
            @click=${() => void host.applySecondary()}
          >
            ${host.secondaryLabel}
          </button>`
        : nothing}`;
  }

  /** Confirm button with hold-to-confirm handlers and shortcut hint. */
  private renderConfirmButton(text: WarAlertDialogLabels) {
    const host = getAlertDialogHost(this);
    const last = host.step >= host.steps.length - 1;
    return html`<button
      type="button"
      part="confirm"
      data-variant=${host.confirmVariant}
      aria-disabled=${host.loading || host.blocked}
      aria-keyshortcuts=${host.shortcut === 'enter'
        ? 'Enter'
        : host.shortcut === 'mod-enter'
          ? 'Control+Enter Meta+Enter'
          : nothing}
      ?data-holding=${host.isHolding}
      @click=${() => {
        if (!host.holdMs) void this.confirm();
      }}
      @pointerdown=${() => host.applyHold()}
      @pointerup=${() => host.handleHold()}
      @pointerleave=${() => host.handleHold()}
      @keydown=${(event: KeyboardEvent) => {
        if (host.holdMs && [' ', 'Enter'].includes(event.key)) {
          event.preventDefault();
          if (!event.repeat) host.applyHold();
        }
      }}
      @keyup=${() => host.handleHold()}
    >
      ${host.loading
        ? html`<span class="spinner" aria-hidden="true"></span>`
        : nothing}
      ${last ? host.confirmLabel || text.confirm : text.next}${host.shortcut
        ? html`<kbd aria-hidden="true"
            >${host.shortcut === 'enter' ? '↵' : '⌘/Ctrl ↵'}</kbd
          >`
        : nothing}
    </button>`;
  }

  private renderModal() {
    const host = getAlertDialogHost(this);
    const text = host.getText();
    const { heading, description } = resolveModalTexts(host);
    const richTitle = host.isSlotted('title');
    const sheet = host.placement === 'bottom-sheet';
    const transition = this.resolveTransition();
    return html`<war-modal
      part="modal"
      exportparts="dialog, header, title, body, footer, close"
      kind="alertdialog"
      controlled
      .open=${host.open || host.isLeaving}
      ?data-leaving=${host.isLeaving}
      .busy=${host.loading}
      .heading=${richTitle ? '' : heading}
      .label=${heading}
      .description=${formatDialogDescription(host, description)}
      .hideClose=${!host.showCloseButton}
      .closeLabel=${text.close}
      .noScrollLock=${host.scrollable}
      .backdropVariant=${host.backdropVariant}
      .backdropOpacity=${host.backdropOpacity}
      .transition=${transition}
      .motion=${host.testMode ? 'reduce' : 'auto'}
      .autoClose=${host.autoCloseMs}
      .size=${host.size === 'auto' ? 'md' : host.size}
      .width=${host.size === 'auto' ? 'fit-content' : ''}
      .dividers=${host.dividers}
      .placement=${host.placement === 'top' ? 'top' : 'center'}
      .variant=${sheet ? 'sheet' : 'dialog'}
      .edge=${sheet ? 'bottom' : 'end'}
      .movable=${host.draggableHeader}
      .returnTo=${host.fallbackFocus}
      .initialFocus=${host.getInitialSelector()}
      dir=${this.closest('[dir]')?.getAttribute('dir') ?? nothing}
      lang=${host.language}
      @war-close-request=${host.handleRequest}
      @war-open-change=${host.applySwallow}
      @war-after-open=${host.applySwallow}
      @war-after-close=${host.applySwallow}
      @war-before-open=${host.applySwallow}
      @war-diagnostic=${host.applySwallow}
      @war-locale-change=${host.applySwallow}
      @keydown=${host.handleKey}
    >
      ${this.renderModalContent(text, description, richTitle)}
    </war-modal>`;
  }

  /** Maps the motion preset to the modal transition. */
  private resolveTransition() {
    const host = getAlertDialogHost(this);
    if (host.testMode || host.animationDuration > 0) return 'none';
    return (
      {
        scale: 'zoom',
        fade: 'fade',
        'slide-up': 'slide',
        none: 'none',
      } as const
    )[host.motionPreset];
  }

  /** Icon, description, feature sections, status and actions inside the modal. */
  private renderModalContent(
    text: WarAlertDialogLabels,
    description: string,
    richTitle: boolean,
  ) {
    const host = getAlertDialogHost(this);
    return html`
      ${
        richTitle
          ? html`<h2 slot="header"><slot name="title"></slot></h2>`
          : nothing
      }
      ${
        host.isSlotted('hero')
          ? html`<div slot="hero"><slot name="hero"></slot></div>`
          : nothing
      }
      ${
        host.hideIcon
          ? nothing
          : html`<span class="icon" part="icon" aria-hidden="true"
              ><slot name="icon">${icons[host.intent]}</slot></span
            >`
      }
      ${host.subtitle ? html`<p class="subtitle">${host.subtitle}</p>` : nothing}
      <div class="description" part="description">
        <slot name="description">${this.renderDescription(description)}</slot>
      </div>
      ${this.renderFeature('details', 'top', text)}
      <slot></slot>
      ${this.renderFeature('guards', text)}
      ${this.renderFeature('details', 'technical', text)}
      ${this.renderFeature('timers', 'session', text)}
      ${
        host.progressValue >= 0
          ? html`<progress
              max="1"
              .value=${host.progressValue}
              aria-label=${host.progressLabel || text.working}
            ></progress>`
          : nothing
      }
      <p class="status" role="status">
        ${host.loading ? host.progressLabel || text.working : ''}
      </p>
      <p class="error" part="error" role="alert">${host.failure}</p>
      ${this.renderActions(text)}
    `;
  }
}
