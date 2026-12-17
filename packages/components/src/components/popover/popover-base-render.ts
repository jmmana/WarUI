import { html, nothing } from 'lit';
import { pseudo, sanitizeHtml } from './popover-format.js';
import { hide } from '@floating-ui/dom';
import { getPopoverHost } from './popover-host.js';
import { WarPopoverBaseItems } from './popover-base-items.js';

/** Body, items, picker, footer and trigger rendering of the popover. */
export abstract class WarPopoverBaseRender extends WarPopoverBaseItems {
  protected renderBody(): unknown {
    const host = getPopoverHost(this);
    if (this.error)
      return html`<div part="error" role="alert">
        ${this.error}
        ${
          this.loadContent
            ? html`<button type="button" @click=${() => void this.retry()}>
                ${host.text('popoverRetry')}
              </button>`
            : nothing
        }
      </div>`;
    if (this.loading)
      return html`<div part="loading" role="status">
        ${host.text('popoverLoading')}
      </div>`;
    const step = this.steps?.[this.stepIndex];
    const format = this.template || host.busyContent ? this.format : undefined;
    return html`${
        this.media
          ? html`<img part="media" src=${this.media} alt=${this.mediaAlt} />`
          : nothing
      }
      ${step ? html`<div>${step.content}</div>` : nothing}
      ${
        this.content
          ? html`<div part="content">
              ${this.pseudoLocale ? pseudo(this.content) : this.content}
            </div>`
          : nothing
      }
      ${
        this.contentHtml
          ? sanitizeHtml(this.contentHtml, this.ownerDocument)
          : nothing
      }
      ${this.template ? this.template(this.data, format!) : nothing}
      ${host.busyContent ?? nothing}
      ${
        this.validationMessages
          ? html`<ul part="messages">
              ${this.validationMessages.map((m) => html`<li>${m}</li>`)}
            </ul>`
          : nothing
      }
      ${this.renderItems()} ${this.renderPicker()}
      <slot @slotchange=${() => void this.reposition()}></slot>`;
  }
  private renderItems(): unknown {
    return this.renderFeature('items');
  }
  private renderPicker(): unknown {
    return this.renderFeature('picker');
  }
  private renderFooter(): unknown {
    const host = getPopoverHost(this);
    const buttons: unknown[] = (this.actions ?? []).map(
      (action) =>
        html`<button
          type="button"
          data-severity-action=${action.severity ?? nothing}
          @click=${() => host.runAction(action)}
        >
          ${action.label}
        </button>`,
    );
    if (this.variant === 'confirm') buttons.push(this.renderConfirmButtons());
    if (this.steps) buttons.push(this.renderStepControls());
    const slotted = !!this.querySelector(':scope > [slot="footer"]');
    return html`<div
      part=${buttons.length || slotted ? 'footer' : 'footer empty-region'}
    >
      <slot name="footer"></slot>${buttons}
    </div>`;
  }
  private renderConfirmButtons(): unknown {
    const host = getPopoverHost(this);
    return html`<button
        type="button"
        data-cancel
        @click=${() => {
          host.fire('cancel', undefined);
          void this.hide('cancel');
        }}
      >
        ${host.text('popoverCancel')}
      </button>
      <button
        type="button"
        data-confirm
        data-severity-action=${this.severity === 'danger' ? 'danger' : 'primary'}
        @click=${() => {
          host.fire('confirm', undefined);
          void this.hide('confirm');
        }}
      >
        ${host.text('popoverConfirm')}
      </button>`;
  }
  private renderStepControls(): unknown {
    const host = getPopoverHost(this);
    const steps = this.steps!;
    const last = this.stepIndex >= steps.length - 1;
    return html`<span part="step">
        ${host.text('popoverStep', {
          current: this.format.number(this.stepIndex + 1),
          total: this.format.number(steps.length),
        })}
      </span>
      <button
        type="button"
        data-back
        ?disabled=${this.stepIndex === 0}
        @click=${() => this.goTo(this.stepIndex - 1)}
      >
        ${host.text('popoverBack')}
      </button>
      <button
        type="button"
        data-next
        @click=${() =>
          last ? void this.hide('action') : this.goTo(this.stepIndex + 1)}
      >
        ${host.text(last ? 'popoverDone' : 'popoverNext')}
      </button>`;
  }
  /** The anchor area; subclasses can supply a built-in trigger. */
  protected renderTrigger(): unknown {
    return html`<slot
      name="trigger"
      @slotchange=${() => this.rebind()}
    ></slot>`;
  }
  /** Attaches the trigger listeners again. */
  protected rebind(): void {
    const host = getPopoverHost(this);
    host.bindAnchor();
  }
}
