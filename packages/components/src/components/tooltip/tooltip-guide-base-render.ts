import { getTooltipGuideInternals, getTooltipGuideHost } from './tooltip-guide-internals.js';
import { getData, getActiveIndex, getProgress } from './tooltip-guide-steps.js';
import { renderBanner, renderBeacon, renderSpotlight, renderActions } from './tooltip-guide-render-parts.js';
import { html, nothing } from 'lit';
import { TooltipGuideLifecycleBase } from './tooltip-guide-base-lifecycle.js';

/** Holds the render template of the tooltip guide. */
export abstract class TooltipGuideRenderBase extends TooltipGuideLifecycleBase {
  override render() {
    const host = getTooltipGuideHost(this);
    const internals = getTooltipGuideInternals(this);
    const text = (key: string) => internals.localize.message(key);
    const data = getData(host);
    const current = getActiveIndex(host, data);
    const passive = !!host.nudge;
    return html` <slot @slotchange=${internals.syncTargetTracking}></slot>
      <span data-announce role="status">${internals.announce}</span>
      ${renderBanner(host)} ${renderBeacon(host)} ${renderSpotlight(host)}
      <section
        part="panel"
        id="guide-panel"
        tabindex="-1"
        ?hidden=${!internals.visible}
        role=${passive ? 'tooltip' : 'dialog'}
        aria-labelledby="guide-heading"
        aria-describedby="guide-content"
        ?data-nudge=${passive}
        ?data-fading=${internals.fading}
      >
        <strong id="guide-heading"
          >${host.guideTitle || text('tooltipGuideTitle')}</strong
        >
        <p id="guide-content">${data[current]?.text ?? host.content}</p>
        ${data.length ? html`<p>${getProgress(host, data)}</p>` : nothing}
        ${passive ? nothing : renderActions(host, data, current)}
      </section>`;
  }
}
