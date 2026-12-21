import { html, nothing, type TemplateResult } from 'lit';
import { type TooltipGuideHost, getTooltipGuideInternals } from './tooltip-guide-internals.js';
import { handleShowRequest, getProgress, renderFeedback } from './tooltip-guide-steps.js';
import { wasSeen, helpLink } from './tooltip-guide-state.js';
import type { WarTooltipGuideStep } from './tooltip-guide-state.js';

/** Renders the shared help mode banner. */
export function renderBanner(host: TooltipGuideHost): TemplateResult {
  const internals = getTooltipGuideInternals(host);
  const text = (key: string): string => getTooltipGuideInternals(host).localize.message(key);
  return html`
      <div part="banner" ?hidden=${!host.helpMode || !internals.helpOwner}>
        ${text('tooltipGuideMode')}
        <button type="button" @click=${() => internals.help?.set(false)}>
          ${text('tooltipGuideExit')}
        </button>
      </div>`;
}

/** Renders the focusable beacon hotspot. */
export function renderBeacon(host: TooltipGuideHost): TemplateResult {
  const internals = getTooltipGuideInternals(host);
  const text = (key: string): string => getTooltipGuideInternals(host).localize.message(key);
  const beacon = typeof host.beacon === 'object' ? host.beacon : undefined;
    const hideBeacon =
      !host.beacon ||
      internals.beaconDismissed ||
      (host.once &&
        (internals.seen ||
          wasSeen(host.ownerDocument, host.persistKey, host.storage)));
  return html`
      <button
        type="button"
        part="beacon"
        ?hidden=${hideBeacon}
        ?data-pulse=${beacon?.pulse !== false}
        aria-label=${beacon?.label || text('tooltipGuideBeacon')}
        aria-expanded=${String(internals.visible)}
        aria-controls="guide-panel"
        @click=${() => {
          void handleShowRequest(host, 'beacon');
        }}
      ></button>`;
}

/** Renders the decorative spotlight veil. */
export function renderSpotlight(host: TooltipGuideHost): TemplateResult {
  const internals = getTooltipGuideInternals(host);
    const clickThrough =
      typeof host.spotlight === 'object' &&
      host.spotlight.clickThrough === true;
  const passive = !!host.nudge;
  return html`
      <div
        part="spotlight"
        aria-hidden="true"
        ?hidden=${!internals.visible || !host.spotlight || passive}
        ?data-block=${!clickThrough}
      >
        <div data-shade></div>
        <div data-shade></div>
        <div data-shade></div>
        <div data-shade></div>
      </div>`;
}

/** Renders the learn more link when the guide has one. */
export function renderHelpLink(host: TooltipGuideHost): TemplateResult | typeof nothing {
  const text = (key: string): string => getTooltipGuideInternals(host).localize.message(key);
    const link =
      typeof host.learnMore === 'object' && host.learnMore
        ? host.learnMore
        : null;
    const url = helpLink(
      link?.url ?? (typeof host.learnMore === 'string' ? host.learnMore : ''),
      host.ownerDocument,
    );
    const label = link?.label || text('tooltipGuideLearn');
  return url
                    ? html`<a
                        href=${url.href}
                        target=${url.external ? '_blank' : nothing}
                        rel=${url.external ? 'noopener noreferrer' : nothing}
                        aria-label=${url.external ? getTooltipGuideInternals(host).localize.message('tooltipGuideExternal', { label }) : nothing}
                        >${label}${url.external ? html` <span aria-hidden="true">↗</span>` : nothing}</a
                      >`
                    : nothing;
}

/** Renders the helpful and not helpful buttons when feedback is on. */
export function renderFeedbackButtons(host: TooltipGuideHost): TemplateResult | typeof nothing {
  const internals = getTooltipGuideInternals(host);
  const text = (key: string): string => getTooltipGuideInternals(host).localize.message(key);
  return host.feedback
                    ? html` <button
                          type="button"
                          ?disabled=${internals.response}
                          @click=${() => renderFeedback(host, true)}
                        >
                          ${text('tooltipGuideHelpful')}
                        </button>
                        <button
                          type="button"
                          ?disabled=${internals.response}
                          @click=${() => renderFeedback(host, false)}
                        >
                          ${text('tooltipGuideNotHelpful')}
                        </button>`
                    : nothing;
}

/** Renders the action row with the help link, feedback and step controls. */
export function renderActions(host: TooltipGuideHost, data: readonly WarTooltipGuideStep[], current: number): TemplateResult {
  const text = (key: string): string => getTooltipGuideInternals(host).localize.message(key);
  return html`<div part="actions">
                ${renderHelpLink(host)}
                ${renderFeedbackButtons(host)}
                ${
                  data.length
                    ? html` ${host.steps?.length ? html`<button type="button" ?disabled=${current === 0} @click=${() => host.previous()}>${text('tooltipGuidePrevious')}</button>` : nothing}
                        <button type="button" @click=${() => host.next()}>
                          ${text(current === data.length - 1 ? 'tooltipGuideFinish' : 'tooltipGuideNext')}
                        </button>
                        <button type="button" @click=${() => host.skip()}>
                          ${text('tooltipGuideSkip')}
                        </button>`
                    : html`<button type="button" @click=${() => host.hide()}>
                        ${text('tooltipGuideDismiss')}
                      </button>`
                }
              </div>`;
}
