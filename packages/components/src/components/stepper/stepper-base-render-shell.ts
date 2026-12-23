import { html, nothing, type TemplateResult } from 'lit';
import type { WarStepperVariant } from './stepper-types.js';
import { getStepperHost } from './stepper-host.js';
import { WarStepperBaseRenderPanels } from './stepper-base-render-panels.js';

/** Root, resume offer, panel area and no-script fallback rendering of the stepper. */
export abstract class WarStepperBaseRenderShell extends WarStepperBaseRenderPanels {
  private renderStepper(): TemplateResult {
    const host = getStepperHost(this);
    const variant = this.shownVariant;
    const vertical = this.shownOrientation === 'vertical';
    const inline = this.inlineContent && vertical;
    return html`<div
      class="root"
      data-orientation=${vertical ? 'vertical' : 'horizontal'}
      data-variant=${variant}
      data-labels=${this.labelPlacement}
      data-connector=${this.connector}
      data-size=${this.size}
      data-transition=${(!host.ready && !this.animateOnMount) || (host.ready && host.reducedMotion) ? 'none' : this.transition}
      data-direction=${host.moving}
      dir=${this.direction}
      ?data-inline=${inline}
    >
      ${host.offered ? this.renderResumeOffer() : nothing}
      ${this.renderHeaders(variant)}
      ${
        this.summary
          ? html`<div class="summary" role="status">${this.getSummary()}</div>`
          : nothing
      }
      <slot name="summary"></slot>
      ${this.renderPanelArea(inline)}
    </div>`;
  }
  private renderResumeOffer(): TemplateResult {
    return html`<div class="warnings" role="status">
      ${this.text('stepperResume')}
      <button type="button" @click=${() => this.answerResume(true)}>
        ${this.text('stepperResumeYes')}
      </button>
      <button type="button" @click=${() => this.answerResume(false)}>
        ${this.text('stepperResumeNo')}
      </button>
    </div>`;
  }
  private renderHeaders(variant: WarStepperVariant): unknown {
    const host = getStepperHost(this);
    if (variant.startsWith('mobile')) return host.mobile(variant);
    if (variant === 'progress')
      return html`${host.mobile('mobile-progress')}${host.list()}`;
    return host.list();
  }
  private renderPanelArea(inline: boolean): TemplateResult {
    const host = getStepperHost(this);
    return html`<div class="panels" aria-busy=${host.restoring ? 'true' : 'false'}>
      ${host.restoring && this.persistence?.restorePlaceholder === 'skeleton' ? html`<div class="restore-placeholder" role="status">${this.text('kitLoading')}</div>` : nothing}
      <div
        @pointerdown=${(e: PointerEvent) => host.onPointerDown(e)}
        @pointermove=${(e: PointerEvent) => host.onPointerMove(e)}
        @pointerup=${(e: PointerEvent) => host.onPointerUp(e)}
        @pointercancel=${(e: PointerEvent) => host.onPointerUp(e)}
      >
        ${inline ? nothing : host.items.map((_, i) => host.panel(i))}
        ${host.done ? html`<slot name="completed">${this.text('stepperDone')}</slot>` : nothing}
      </div>
      ${host.feedback()}
      <slot name="actions">${host.actionBar()}</slot>
    </div>`;
  }
  private renderNoJsFallback(): unknown {
    const host = getStepperHost(this);
    if (!this.noJsFallback) return nothing;
    return html`<nav aria-label=${this.label || 'Steps'}>
        ${host.items.map((item, index) => html`<a href="#${host.domId(item.id, 'static')}" aria-current=${index === this.activeStep ? 'step' : nothing}>${item.label}</a>`)}
      </nav>
      ${host.items.map(
        (item) =>
          html`<section id=${host.domId(item.id, 'static')} tabindex="-1">
            <h2>${item.label}</h2>
            ${item.content}
          </section>`,
      )}`;
  }
}
