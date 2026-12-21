import { html, nothing } from 'lit';
import type { SwitchHost } from './switch-host.js';
import { getSwitchInternals } from './switch-internals.js';

/** Join the ids of the visible description parts for aria-describedby. */
function computeDescribedBy(host: SwitchHost, message: string): string {
  return [
    host.reason ? 'reason' : '',
    message ? 'error' : '',
    host.group && (host.groupLabel || host.legend) ? 'group' : '',
    host.description ? 'description' : '',
    host.helpText ? 'help' : '',
    host.locked && host.lockReason ? 'lock' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** Show the tooltip and parts; mark hover state on pointer entry. */
function setTooltipVisible(host: SwitchHost, isHover: boolean): void {
  host.partsShown = true;
  host.tooltipOpen = true;
  if (isHover && host.states) host.toggleAttribute('data-hover', true);
}

/** Clear the hover mark and end the pointer gesture. */
function handlePointerLeave(host: SwitchHost, event: PointerEvent): void {
  host.toggleAttribute('data-hover', false);
  host.onPointerend(event);
}

/** Executes render for WarSwitch. */
export function render(host: SwitchHost) {
  const internals = getSwitchInternals(host);
  const mixed = host.state === 'mixed';
  const message = host.message;
  const showReason = host.showReason && host.reason !== '';
  const describedBy = computeDescribedBy(host, message);
  return html`
    ${host.legend ? html`<span part="legend">${host.legend}</span>` : nothing}
    <button
      type="button"
      part="base"
      role="switch"
      aria-checked=${mixed ? 'mixed' : host.checked ? 'true' : 'false'}
      aria-label=${host.hasAttribute('aria-label') ||
      host.hasAttribute('aria-labelledby')
        ? host.accessibleName
        : nothing}
      aria-description=${host.referencedText('aria-describedby') || nothing}
      aria-posinset=${host.group ? host.itemInfo().position : nothing}
      aria-setsize=${host.group ? host.itemInfo().size : nothing}
      aria-readonly=${host.readOnly ? 'true' : nothing}
      aria-required=${host.required ? 'true' : nothing}
      aria-invalid=${host.showInvalid ? 'true' : nothing}
      aria-describedby=${describedBy || nothing}
      ?disabled=${host.effectivelyDisabled}
      @click=${host.onClick}
      @keydown=${host.onKeydown}
      @keyup=${host.onKeyup}
      @pointerdown=${host.onPointerdown}
      @pointermove=${host.onPointermove}
      @pointerup=${host.onPointerend}
      @pointercancel=${host.onPointerend}
      @pointerenter=${() => setTooltipVisible(host, true)}
      @focus=${() => setTooltipVisible(host, false)}
      @pointerleave=${(e: PointerEvent) => handlePointerLeave(host, e)}
      aria-disabled=${host.locked ? 'true' : nothing}
      aria-busy=${host.hasAttribute('data-pending') || host.loading ? 'true' : nothing}
      title=${(!host.showOnFocus && host.tooltip) || nothing}
      @blur=${host.onBlur}
    >
      ${renderTrack(host)}
      <span part="label" dir=${host.bidi}><slot>${host.emptyContent}</slot></span>
    </button>
    ${renderStatusSpans(host, internals)}
    ${renderMessages(host, message, showReason)}
    <span class="visually-hidden" role="status" aria-live="polite"
      >${host.announcement}</span
    >
  `;
}

/** Renders the segmented labels or the track and thumb. */
function renderTrack(host: SwitchHost) {
  return html`
      ${
        host.variant === 'segmented'
          ? html`<span part="segments" aria-hidden="true"
              >${(host.options || 'Off,On')
                .split(',')
                .slice(0, 2)
                .map(
                  (text, index) =>
                    html`<span
                      part="segment"
                      ?data-active=${(index === 1) === host.checked}
                      >${text.trim()}</span
                    >`,
                )}</span
            >`
          : html`<span
              part="track"
              class=${host.onLabel || host.offLabel ? 'labelled' : ''}
              aria-hidden="true"
              >${host.onLabel
                ? html`<span part="track-label" class="on">${host.onLabel}</span>`
                : nothing}${host.offLabel
                ? html`<span part="track-label" class="off">${host.offLabel}</span>`
                : nothing}<span part="thumb"
                >${host.loading
                  ? html`<span part="spinner"></span>`
                  : host.thumbTemplate
                    ? host.thumbTemplate(host.state)
                    : host.checked
                      ? host.onIcon
                      : host.offIcon}</span
              ></span
            >`
      }
  `;
}

/** Renders the tooltip, text alternative, error, diagnostics and info spans. */
function renderStatusSpans(host: SwitchHost, internals: ReturnType<typeof getSwitchInternals>) {
  return html`
    ${host.showOnFocus && host.tooltipOpen
      ? html`<span part="tooltip" role="tooltip"
          ><slot name="tooltip">${host.tooltip}</slot></span
        >`
      : nothing}
    ${host.textAlternative
      ? html`<span part="text-alternative">${host.describe()}</span>`
      : nothing}
    ${host.errorState
      ? html`<span part="error-state" role="alert"
          >${host.errorState}
          <button type="button" part="retry" @click=${() => host.retry()}>
            ${host.msg('switchRetry')}
          </button></span
        >`
      : nothing}
    ${host.showDiagnostics
      ? html`<span part="diagnostics"
          >renders ${internals.perf.renders}, max
          ${internals.perf.maxRenderMs.toFixed(2)} ms</span
        >`
      : nothing}
    ${host.formattedValues
      ? html`<span part="meta">${host.formattedValues}</span>`
      : nothing}
    ${host.print && !host.lazyHidden()
      ? html`<span part="print" aria-hidden="true">${host.printText()}</span>`
      : nothing}
    ${host.schedule && !host.lazyHidden() && host.getScheduleText()
      ? html`<span part="schedule">${host.getScheduleText()}</span>`
      : nothing}
    ${host.description && !host.lazyHidden()
      ? html`<span id="description" part="description"
          ><slot name="description">${host.description}</slot></span
        >`
      : nothing}
    ${host.locked
      ? html`<span id="lock" part="lock">🔒 ${host.lockReason}</span>`
      : nothing}
    ${host.showModified && host.differsFromDefault()
      ? html`<span part="modified" title=${host.modifiedLabel}>● ${host.modifiedLabel}</span>`
      : nothing}
  `;
}

/** Renders the help, reason, group, error and confirmation prompt. */
function renderMessages(host: SwitchHost, message: string, showReason: boolean) {
  return html`
    ${host.helpText && !host.lazyHidden()
      ? html`<span id="help" part="help"
          ><slot name="help">${host.helpText}</slot></span
        >`
      : nothing}
    ${
      host.reason
        ? html`<span
            id="reason"
            part="reason"
            class=${showReason ? '' : 'visually-hidden'}
            >${host.reason}</span
          >`
        : nothing
    }
    ${
      host.group && (host.groupLabel || host.legend)
        ? html`<span id="group" class="visually-hidden"
            >${host.msg('switchGroup', { label: host.groupLabel || host.legend })}</span
          >`
        : nothing
    }
    ${
      message
        ? html`<span id="error" part="error" role="alert">${message}</span>`
        : nothing
    }
    ${renderPrompt(host)}
  `;
}

/** Renders the confirmation prompt while a change is pending. */
function renderPrompt(host: SwitchHost) {
  return host.pending
        ? html`<div
            part="prompt"
            role="alertdialog"
            aria-labelledby="prompt-text"
            @keydown=${host.onPromptKey}
          >
            <span id="prompt-text"
              >${host.confirmMessage || host.msg('switchConfirm')}</span
            >
            <button
              type="button"
              part="confirm"
              @click=${() => host.answer(true)}
            >
              ${host.msg('switchConfirmYes')}
            </button>
            <button
              type="button"
              part="cancel"
              @click=${() => host.answer(false)}
            >
              ${host.msg('switchConfirmNo')}
            </button>
          </div>`
        : nothing;
}
