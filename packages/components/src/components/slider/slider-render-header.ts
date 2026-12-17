import { html, nothing, render } from 'lit';
import { BUILTIN_ICON_PATHS } from './slider-constants.js';
import type { SliderHost } from './slider-host.js';

import type { CoreRenderContext } from './slider-render-context.js';
import type { DataAndAriaContext } from './slider-render-data.js';
import type { TrackSectionResult } from './slider-render-track.js';
import type { ArcSectionResult } from './slider-render-arc.js';
import { renderEndIcon } from './slider-render-icons.js';
import { getMediaIconName } from './slider-media-controls.js';
import { handleStepButtonPointerDown, handleStepButtonPointerUp, handleStepButtonClick, handleFinishButtonRepeat } from './slider-buttons.js';
import { getTestId } from './slider-reliability-ops.js';
import { handleSlotChange } from './slider-shadow-dom.js';

/** Renders the slider header row, control row (mute, icons, steppers), and print summary text. */
export function renderHeaderAndControl(
  host: SliderHost,
  core: CoreRenderContext,
  data: DataAndAriaContext,
  track: TrackSectionResult,
  arc: ArcSectionResult,
) {
  const {
    pct, formatted, accessibleName, showHint, hintText,
    decDisabled, incDisabled, isArc, hasLabelSlotOrText,
  } = core;
  const {
    resolvedMinLabel, resolvedMaxLabel, showTimeZone, resolvedTz,
    readoutPos, readoutNode,
  } = data;
  const { trackNode } = track;
  const { arcNode } = arc;
  const headerNode =
    hasLabelSlotOrText ||
    host.isSlottedHeader ||
    host.showValue ||
    showHint ||
    showTimeZone
      ? html`<div class="header" part="header" id=${host.headerId}>
          <slot name="header" @slotchange=${(e: Event) => handleSlotChange(host, e)}>
            ${hasLabelSlotOrText
              ? html`<span
                  class="label"
                  part="label"
                  data-testid=${getTestId(host, 'label')}
                  id=${host.labelId}
                  title=${host.label || nothing}
                  ><slot
                    name="label"
                    @slotchange=${(e: Event) => handleSlotChange(host, e)}
                    >${host.renderBidi(
                      host.label,
                      host.formatVisualText(host.label),
                    )}</slot
                  ></span
                >`
              : html`<span></span>`}
            <span class="header-meta">
              ${showTimeZone
                ? html`<span
                    class="timezone"
                    part="timezone"
                    title=${host.getMessage('sliderTimeZone', {
                      timeZone: resolvedTz,
                    })}
                    >${resolvedTz}</span
                  >`
                : nothing}
              ${showHint
                ? html`<span class="step-hint" part="step-hint"
                    >${hintText}</span
                  >`
                : nothing}
              ${host.showValue
                ? html`<span class="value" part="value" data-testid=${getTestId(host, 'value')}
                    >${host.renderBidi(
                      formatted,
                      host.formatVisualText(formatted, { translated: true }),
                    )}</span
                  >`
                : nothing}
            </span>
          </slot>
        </div>`
      : nothing;

  const showMuteControl =
    !isArc && (host.muteButton || (Boolean(host.media) && !host.seek));
  const mediaIconName = getMediaIconName(host, pct);
  const mediaIconPath = BUILTIN_ICON_PATHS[mediaIconName] ?? '';

  const needsControlRow =
    !isArc &&
    (showMuteControl ||
      host.buttons ||
      Boolean(host.startIcon) ||
      Boolean(host.endIcon) ||
      readoutPos === 'start' ||
      readoutPos === 'end');

  const primaryControl = isArc
    ? arcNode
    : needsControlRow
      ? html`<div class="control-row" part="control-row">
          ${readoutPos === 'start' ? readoutNode : nothing}
          ${showMuteControl
            ? html`<button
                type="button"
                class="icon-btn"
                part="mute-button"
                aria-pressed=${host.muted ? 'true' : 'false'}
                aria-label=${host.muted
                  ? host.getMessage('sliderUnmute')
                  : host.getMessage('sliderMute')}
                ?disabled=${host.disabled}
                @click=${() => host.toggleMute()}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                  <path d=${mediaIconPath}></path>
                </svg>
              </button>`
            : nothing}
          ${renderEndIcon(host, host.startIcon, host.startIconLabel, 'start-icon')}
          ${host.buttons
            ? html`<button
                type="button"
                class="step-btn"
                part="decrement-button"
                data-testid=${getTestId(host, 'decrement')}
                tabindex=${host.keyboardAlternatives ? '0' : '-1'}
                aria-label=${host.getMessage('sliderDecrease')}
                ?disabled=${decDisabled}
                @pointerdown=${(e: PointerEvent) =>
                  handleStepButtonPointerDown(host, -1, e)}
                @pointerup=${() => handleStepButtonPointerUp(host)}
                @pointercancel=${() => handleFinishButtonRepeat(host)}
                @lostpointercapture=${() => handleFinishButtonRepeat(host)}
                @click=${() => handleStepButtonClick(host, -1)}
              >
                &minus;
              </button>`
            : nothing}
          ${trackNode}
          ${host.buttons
            ? html`<button
                type="button"
                class="step-btn"
                part="increment-button"
                data-testid=${getTestId(host, 'increment')}
                tabindex=${host.keyboardAlternatives ? '0' : '-1'}
                aria-label=${host.getMessage('sliderIncrease')}
                ?disabled=${incDisabled}
                @pointerdown=${(e: PointerEvent) =>
                  handleStepButtonPointerDown(host, 1, e)}
                @pointerup=${() => handleStepButtonPointerUp(host)}
                @pointercancel=${() => handleFinishButtonRepeat(host)}
                @lostpointercapture=${() => handleFinishButtonRepeat(host)}
                @click=${() => handleStepButtonClick(host, 1)}
              >
                +
              </button>`
            : nothing}
          ${renderEndIcon(host, host.endIcon, host.endIconLabel, 'end-icon')}
          ${readoutPos === 'end' ? readoutNode : nothing}
        </div>`
      : trackNode;

  const printSummaryText = host.getMessage('sliderPrintSummary', {
    label: accessibleName,
    value: formatted,
    min: resolvedMinLabel,
    max: resolvedMaxLabel,
  });
  return { headerNode, primaryControl, printSummaryText };
}
