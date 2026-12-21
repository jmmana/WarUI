import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import type { CopyRenderView } from './copy-button-render-view.js';
import type { CopyButtonHost } from './copy-button-host.js';
import { getReasonText, getTestId } from './copy-manual-fallback.js';
import { getShortcutAriaLabel } from './copy-shortcut-clear.js';


/** Renders the header slot and the base button of the copy button. */
export function renderCopyBaseButton(host: CopyButtonHost, view: CopyRenderView) {
  const { dir, customLineHeight, hasHeader, role, level, describedBy, position, size, name } = view;
  return html`<span part="header" ?hidden=${!hasHeader}
      ><slot name="header" @slotchange=${host.refreshSlot}></slot></span
        ><button
      part="base"
      data-testid=${ifDefined(getTestId(host, 'base'))}
      type="button"
      dir=${dir}
      style=${ifDefined(
        customLineHeight ? `line-height:${customLineHeight}` : undefined,
      )}
      role=${ifDefined(role)}
      ?disabled=${host.disabled}
      aria-busy=${host.loading || host.working ? 'true' : 'false'}
      aria-pressed=${host.selected ? 'true' : nothing}
      aria-invalid=${host.dataState === 'invalid' ? 'true' : 'false'}
      aria-describedby=${ifDefined(describedBy)}
      aria-disabled=${String(host.blocked)}
      aria-keyshortcuts=${ifDefined(getShortcutAriaLabel(host))}
      aria-label=${ifDefined(name)}
      aria-posinset=${ifDefined(position ?? undefined)}
      aria-setsize=${ifDefined(size ?? undefined)}
      aria-level=${ifDefined(level)}
      @click=${host.handleClick}
      @pointerenter=${host.handleBasePointerEnter}
      @pointerleave=${host.handleBasePointerLeave}
      @focus=${host.handleBaseFocus}
      @blur=${host.handleBaseBlur}
      @keydown=${host.handleBaseKey}
    >
      ${renderCopyButtonContent(host, view)}
    </button>`;
}

/** Renders the spinner, icon, label, hint, count and end slot inside the base button. */
export function renderCopyButtonContent(host: CopyButtonHost, view: CopyRenderView) {
  const { bidiDir, fullLabel, shortenedLabel, wasShortened } = view;
  return html`${
        host.loading || host.working
          ? html`<span part="spinner" aria-hidden="true"></span>`
          : nothing
      }
      ${renderCopyStartIcon(host)}
      <span
        part="label"
        data-testid=${ifDefined(getTestId(host, 'label'))}
        dir=${ifDefined(bidiDir)}
        data-bidi=${host.bidi}
        title=${ifDefined(wasShortened ? fullLabel : undefined)}
        ><slot @slotchange=${host.refreshSlot}
          >${host.iconOnly ? '' : shortenedLabel}</slot
        ></span
      >
      ${renderCopyHintAndCount(host, view.formattedCount)}
      <span part="end"><slot name="end"></slot></span>
    </button>
    `;
}

/** Renders the success, error or copy icon at the start of the button. */
export function renderCopyStartIcon(host: CopyButtonHost) {
  return html`<span part="start"
        >${
          host.state === 'success'
            ? keyed(
                host.drawn,
                html`<span
                  part="icon"
                  data-testid=${ifDefined(getTestId(host, 'icon'))}
                  aria-hidden="true"
                  ><slot name="success"
                    ><svg viewBox="0 0 24 24">
                      <path d="M5 12.5l4.5 4.5L19 7.5" /></svg></slot
                ></span>`,
              )
            : host.state === 'error'
              ? html`<span
                  part="error-icon"
                  data-testid=${ifDefined(getTestId(host, 'error-icon'))}
                  aria-hidden="true"
                  ><slot name="error"
                    ><svg viewBox="0 0 24 24">
                      <path d="M6 6l12 12M18 6L6 18" /></svg></slot
                ></span>`
              : html`<slot name="start"
                  >${
                    host.noIcon
                      ? nothing
                      : html`<span
                          part="copy-icon"
                          data-testid=${ifDefined(getTestId(host, 'copy-icon'))}
                          aria-hidden="true"
                          ><svg viewBox="0 0 24 24">
                            <rect x="9" y="9" width="11" height="11" rx="2" />
                            <path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg
                        ></span>`
                  }</slot
                >`
        }</span
      >`;
}

/** Renders the hint text and the copy counter. */
export function renderCopyHintAndCount(host: CopyButtonHost, formattedCount: string) {
  return html`${
        host.hint.trim()
          ? html`<span
              part="hint"
              id="hint"
              data-testid=${ifDefined(getTestId(host, 'hint'))}
              aria-hidden="true"
              >${host.hint.trim()}</span
            >`
          : nothing
      }
      ${
        host.showCount && host.count > 0
          ? html`<span
              part="count"
              data-testid=${ifDefined(getTestId(host, 'count'))}
              aria-hidden="true"
              title=${host.t('copyButtonCount', { count: host.count })}
              >${formattedCount}</span
            >`
          : nothing
      }`;
}

/** Renders the reason, description, external description and state message. */
export function renderCopyDescriptions(host: CopyButtonHost, view: CopyRenderView) {
  const { hasEmptySlot, showDesc, descriptionText, extDesc, stateMsg } = view;
  return html`${
      getReasonText(host)
        ? html`<span
            id="reason"
            part="reason"
            ?hidden=${!host.showReason || (host.isEmpty && hasEmptySlot)}
            >${getReasonText(host)}</span
          >`
        : nothing
    }
    ${
      showDesc
        ? html`<span
            id="description"
            part="description"
            class=${
              host.textAlternative === 'assistive' ? 'visually-hidden' : ''
            }
            >${descriptionText}</span
          >`
        : nothing
    }
    ${
      extDesc
        ? html`<span id="external-description" class="visually-hidden"
            >${extDesc}</span
          >`
        : nothing
    }
    ${
      stateMsg
        ? html`<span id="state-message" part="state-message"
            >${stateMsg}</span
          >`
        : nothing
    }`;
}

/** Renders the summary, lazy placeholder and diagnostics panel. */
export function renderCopyDiagnostics(host: CopyButtonHost) {
  return html`${
      host.summaryNotice
        ? html`<span part="summary">${host.summaryNotice}</span>`
        : nothing
    }
    ${
      host.lazyPlaceholder
        ? html`<span part="placeholder">${host.lazyPlaceholder}</span>`
        : nothing
    }
    ${
      host.diagnosticsEnabled
        ? html`<div
            part="diagnostics"
            role="region"
            aria-label="Copy button diagnostics"
          >
            <button
              type="button"
              aria-expanded=${String(host.diagnosticsOpen)}
              @click=${host.toggleDiagnostics}
            >
              Diagnostics (${host.perf.lastRenderMs}ms /
              ${host.perf.budgetMs}ms)
            </button>
            ${
              host.diagnosticsOpen
                ? html`<pre>
${JSON.stringify(
                      {
                        localOnly: true,
                        state: host.current,
                        dataState: host.dataState,
                        perf: host.perf,
                        events: host.eventLog.length,
                      },
                      null,
                      2,
                    )}</pre>`
                : nothing
            }
          </div>`
        : nothing
    }`;
}
