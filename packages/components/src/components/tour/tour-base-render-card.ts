import { type WarTourStep } from './tour-model.js';
import { html, nothing, type TemplateResult } from 'lit';
import { getTourHost } from './tour-host.js';
import { WarTourBaseRender } from './tour-base-render.js';

/** Card rendering of the tour: the full markup is in the `card` feature. */
export abstract class WarTourBaseRenderCard extends WarTourBaseRender {
  private renderCard(step: WarTourStep): TemplateResult {
    const drawn = this.renderFeature('card', step);
    if (drawn !== nothing) return drawn as TemplateResult;
    // Without the card feature the step still reads and the tour can be closed.
    const host = getTourHost(this);
    return html`<div class="card" part="popover" role="dialog" tabindex="-1">
      <h2>${host.fill(step.title)}</h2>
      <p>${host.fill(step.text)}</p>
      ${step.slot ? html`<slot name=${step.slot}></slot>` : nothing}
      <slot></slot>
      <button type="button" @click=${() => host.requestClose('button')}>
        ${host.text('tourClose')}
      </button>
    </div>`;
  }
}
