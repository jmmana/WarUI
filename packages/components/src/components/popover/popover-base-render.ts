import { html, nothing } from 'lit';
import { pseudo, sanitizeHtml } from './popover-format.js';
import '@floating-ui/dom';
import { getPopoverHost } from './popover-host.js';
import { WarPopoverBaseItems } from './popover-base-items.js';

/** Body, items, picker, footer and trigger rendering of the popover. */
export abstract class WarPopoverBaseRender extends WarPopoverBaseItems {
  /** @exception default-path */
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
  /** @exception default-path */
  private renderFooter(): unknown {
    const buttons = this.renderFeature('footer');
    const hasButtons =
      !!this.actions?.length || this.variant === 'confirm' || !!this.steps;
    const slotted = !!this.querySelector(':scope > [slot="footer"]');
    return html`<div
      part=${hasButtons || slotted ? 'footer' : 'footer empty-region'}
    >
      <slot name="footer"></slot>${buttons}
    </div>`;
  }
  /** The anchor area; subclasses can supply a built-in trigger. @exception default-path */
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
