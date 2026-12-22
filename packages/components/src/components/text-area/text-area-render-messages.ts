import type { TextAreaRenderState } from './text-area-render.js';
import { html, nothing, type TemplateResult } from 'lit';

import { getTestIdAttr } from './text-area-diagnostics.js';

import { getMessage, handlePseudoDisplay, handleTVisual } from './text-area-i18n-messages.js';
import { renderStatusIcon } from './text-area-corner-actions.js';
import { renderCounter } from './text-area-counter-render.js';

import { renderSaveIndicator } from './text-area-drafts-render.js';

import type { WarTextAreaHost } from './text-area-host.js';

/** Render the footer section section. @exception default-path */
export function renderFooterSection(host: WarTextAreaHost, state: TextAreaRenderState): TemplateResult<1> {
  const { box, tabHintText, chatHintText, effectiveBidi, validation, successText, hintText, hasCounter, hasFooterMessages, hasSaveIndicator, formattedDateStr } = state;
  return html`        ${hasFooterMessages || hasCounter || hasSaveIndicator || Boolean(formattedDateStr)
          ? html`<div part="footer" class="footer">
            ${hasFooterMessages
              ? html`<div part="messages" class="messages">
                    ${ renderBusy(host)}
                    ${renderError(host, state)}
                    ${renderWarning(host, state)}
                    ${renderSuccess(host, effectiveBidi, successText)}
                    ${renderHint(host, effectiveBidi, hintText)}
                    ${renderTabHint(host, tabHintText)}
                    ${renderChatHint(host, chatHintText)}
                  </div>`
              : nothing}
            ${renderDate(host, formattedDateStr, effectiveBidi)}
            ${renderSaveIndicator(host)}
            ${renderCounter(host, validation, box.showCount)}
          </div>`
          : nothing}`;
}

/** Render the busy section. */
export function renderBusy(host: WarTextAreaHost): TemplateResult<1> | typeof nothing {
  return host.isValidating ? html`<p
                        part="busy"
                        id=${host.busyId}
                        class="message message-busy"
                      >
                        <span
                          class="busy-spinner"
                          aria-hidden="true"
                        ></span>
                        <span>${handleTVisual(host, 'textAreaValidating')}</span>
                      </p>`
                      : nothing;
}

/** Render the error section. */
export function renderError(host: WarTextAreaHost, state: TextAreaRenderState): TemplateResult<1> | typeof nothing {
  const { effectiveBidi, validation, hasVisibleError } = state;
  return hasVisibleError
                      ? html`<p
                        part="error"
                        data-testid=${getTestIdAttr(host, 'error')}
                        id=${host.errorId}
                        class="message message-error"
                        dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                        data-bidi=${effectiveBidi}
                      >
                        ${renderStatusIcon(host, 'error')}
                        <span>${handlePseudoDisplay(host, validation.visibleErrors[0] ?? '')}</span>
                      </p>`
                      : nothing;
}

/** Render the warning section. */
export function renderWarning(host: WarTextAreaHost, state: TextAreaRenderState): TemplateResult<1> | typeof nothing {
  const { effectiveBidi, validation, hasWarning } = state;
  return hasWarning
                      ? html`<p
                        part="warning"
                        id=${host.warningId}
                        class="message message-warning"
                        dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                        data-bidi=${effectiveBidi}
                      >
                        ${renderStatusIcon(host, 'warning')}
                        <span>${handlePseudoDisplay(host, validation.warnings[0] ?? '')}</span>
                      </p>`
                      : nothing;
}

/** Render the success section. */
export function renderSuccess(host: WarTextAreaHost, effectiveBidi: "isolate" | "none" | "plaintext", successText: string): TemplateResult<1> | typeof nothing {
  return successText
                      ? html`<p
                        part="success"
                        id=${host.successId}
                        class="message message-success"
                        dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                        data-bidi=${effectiveBidi}
                      >
                        ${renderStatusIcon(host, 'success')}
                        <span>${handlePseudoDisplay(host, successText)}</span>
                      </p>`
                      : nothing;
}

/** Render the hint section. */
export function renderHint(host: WarTextAreaHost, effectiveBidi: "isolate" | "none" | "plaintext", hintText: string): TemplateResult<1> | typeof nothing {
  return hintText
                      ? html`<p
                        part="hint"
                        id=${host.hintId}
                        class="message message-hint"
                        dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                        data-bidi=${effectiveBidi}
                      >
                        ${handlePseudoDisplay(host, hintText)}
                      </p>`
                      : nothing;
}

/** Render the tab hint section. */
export function renderTabHint(host: WarTextAreaHost, tabHintText: string): TemplateResult<1> | typeof nothing {
  return tabHintText
                      ? html`<p
                        part="tab-hint"
                        id=${host.tabHintId}
                        class="message message-hint"
                      >
                        ${handlePseudoDisplay(host, tabHintText)}
                      </p>`
                      : nothing;
}

/** Render the chat hint section. */
export function renderChatHint(host: WarTextAreaHost, chatHintText: string): TemplateResult<1> | typeof nothing {
  return chatHintText
                      ? html`<p
                        part="chat-hint"
                        id=${host.chatHintId}
                        class="message message-hint"
                      >
                        ${handlePseudoDisplay(host, chatHintText)}
                      </p>`
                      : nothing;
}

/** Render the date section. */
export function renderDate(host: WarTextAreaHost, formattedDateStr: string | undefined, effectiveBidi: "isolate" | "none" | "plaintext"): TemplateResult<1> | typeof nothing {
  return formattedDateStr
              ? html`<span
                    part="date"
                    class="meta-date"
                    dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                    data-bidi=${effectiveBidi}
                    aria-label=${`${getMessage(host, 'textAreaDateLabel')}: ${formattedDateStr}`}
                    >${handlePseudoDisplay(host, formattedDateStr)}</span
                  >`
              : nothing;
}
