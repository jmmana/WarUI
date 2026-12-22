import { html, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { pseudo } from './popover-format.js';
import { getPopoverHost } from './popover-host.js';
import { WarPopoverBaseRender } from './popover-base-render.js';

/** Floating panel and header rendering of the popover. */
export abstract class WarPopoverBaseRenderPanel extends WarPopoverBaseRender {
  /** Renders the panel with the role that fits the variant. */
  private renderPanel(shown: boolean, heading: string | undefined): unknown {
    const host = getPopoverHost(this);
    const role =
      this.variant === 'tooltip'
        ? 'tooltip'
        : this.variant === 'confirm'
          ? 'alertdialog'
          : 'dialog';
    return html`<div
      part="panel"
      id=${host.uid}
      popover=${this.inline ? nothing : 'manual'}
      role=${role}
      tabindex="-1"
      ?hidden=${!shown}
      ?inert=${host.phase === 'closing'}
      aria-modal=${this.modal ? 'true' : nothing}
      aria-label=${host.accessibleName()}
      aria-description=${this.description || nothing}
      dir=${this.dir || nothing}
      data-testid=${this.testId || nothing}
      data-state=${this.inline ? 'open' : host.phase}
      data-transition=${this.transition}
      data-variant=${this.variant}
      data-size=${this.size}
      data-density=${host.effectiveDensity()}
      data-elevation=${this.elevation}
      data-severity=${this.severity === 'none' ? nothing : this.severity}
      data-tone=${this.tone}
      data-shape=${this.shape}
      data-arrow-style=${this.arrowStyle}
      data-writing=${this.writingMode}
      ?data-fade=${this.fadeEdges}
      style=${this.getPanelStyle()}
      @pointerenter=${() => this.handlePanelEnter()}
      @pointerleave=${(event: PointerEvent) => this.handlePanelLeave(event)}
      @focusin=${() => clearTimeout(host.autoTimer)}
      @focusout=${(event: FocusEvent) => this.handlePanelFocusOut(event)}
    >
      ${this.arrow ? html`<span part="arrow"></span>` : nothing}
      ${this.renderHeader(heading)}
      <div part="body">
        ${this.lazyParts && !shown ? nothing : host.renderBody()}
      </div>
      ${host.renderFooter()}
    </div>`;
  }
  /** Inline custom properties for duration, arrow and stacking. */
  private getPanelStyle(): ReturnType<typeof cssomStyle> {
    const host = getPopoverHost(this);
    return cssomStyle({
      '--_duration': `${host.effectiveDuration()}ms`,
      '--_arrow': `${this.arrowSize}px`,
      ...(this.zIndex ? { '--war-popover-z-index': `${this.zIndex}` } : {}),
      ...(this.maxWidth
        ? { '--war-popover-max-width': `${this.maxWidth}px` }
        : {}),
      ...(this.maxHeight
        ? { '--war-popover-max-height': `${this.maxHeight}px` }
        : {}),
    });
  }
  private handlePanelEnter(): void {
    const host = getPopoverHost(this);
    if (this.hoverBridge) clearTimeout(host.closeTimer);
    clearTimeout(host.autoTimer);
  }
  private handlePanelLeave(event: PointerEvent): void {
    const host = getPopoverHost(this);
    if (host.has('hover') && event.pointerType !== 'touch')
      host.later(false, 'hover');
    host.startAutoClose();
  }
  private handlePanelFocusOut(event: FocusEvent): void {
    const host = getPopoverHost(this);
    const next = event.relatedTarget as Node | null;
    if (
      host.has('focus') &&
      next &&
      !host.containsNode(next) &&
      next !== host.anchorElement
    )
      void this.hide('blur');
  }
  /** Renders the avatar as an image for URLs, as text otherwise. */
  private renderAvatar(): unknown {
    if (!this.avatar) return nothing;
    return html`<span part="avatar">
      ${
        /^(https?:|data:image|\/)/.test(this.avatar)
          ? html`<img src=${this.avatar} alt="" />`
          : this.avatar
      }
    </span>`;
  }
  /** Renders the header: icon, titles, badges, actions slot and window controls. */
  private renderHeader(heading: string | undefined): unknown {
    const host = getPopoverHost(this);
    const custom = !!this.querySelector(':scope > [slot="header"]');
    const hasHeader =
      !!heading ||
      custom ||
      this.closable ||
      !!this.icon ||
      !!this.avatar ||
      !!this.badge;
    return html`<div
      part=${hasHeader ? 'header' : 'header empty-region'}
      ?data-movable=${this.movable || this.swipeToClose}
      tabindex=${this.movable ? '0' : nothing}
      @pointerdown=${host.handleDrag}
      @keydown=${host.handleMoveKey}
    >
      ${
        this.icon
          ? html`<span part="icon" aria-hidden="true">${this.icon}</span>`
          : nothing
      }
      ${this.renderAvatar()}
      <span part="heading">
        <slot name="header">
          ${this.pseudoLocale && heading ? pseudo(heading) : heading}
        </slot>
      </span>
      ${this.badge ? html`<span part="badge">${this.badge}</span>` : nothing}
      ${
        this.closable
          ? html`<button
              type="button"
              part="close"
              aria-label=${host.text('popoverClose')}
              @click=${() => void this.hide('close-button')}
            >
              ×
            </button>`
          : nothing
      }
    </div>`;
  }
}
