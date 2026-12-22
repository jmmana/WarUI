import { renderChipLeading } from './chip-render-leading.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { abbreviateChipLabel, toPseudoLocale } from './chip-i18n.js';
import { formatChipCountSummary } from './chip-reliability.js';

import {
  getChipFormattedDate,
  getChipMessage,
  formatChipCountText,
} from './chip-locale.js';
import { getChipTestId } from './chip-runtime.js';
import { setChipFault, getChipHealth } from './chip-faults.js';
import { hasChipLoadingFeature } from './chip-features.js';
import { isChipDisabled } from './chip-state.js';

import type { WarChipHost } from './chip-host.js';

/** Format the label with the host formatter, falling back to the last good text. */
function formatChipLabelText(host: WarChipHost): string {
  let formattedLabel = host.label;
  if (host.labelFormatter && host.label) {
    try {
      formattedLabel = String(host.labelFormatter(host.label));
      host.lastGoodLabel = formattedLabel;
    } catch (error) {
      setChipFault(host, 'labelFormatter', error);
      formattedLabel = host.lastGoodLabel ?? host.label;
    }
  } else if (host.label) {
    host.lastGoodLabel = host.label;
  }
  return formattedLabel;
}

/** Resolve the shown count text, whether it was summarised and its exact value. */
function resolveChipCountDisplay(
  host: WarChipHost,
  count: number | undefined,
): { shown?: string; summarised: boolean; exact?: string } {
  let shown: string | undefined;
  let isSummarised = false;
  let countSummaryExact: string | undefined;
  if (count !== undefined) {
    if (host.formatter) {
      try {
        shown = String(host.formatter(count));
        host.lastGoodCountText = shown;
      } catch (error) {
        setChipFault(host, 'formatter', error);
        shown = host.lastGoodCountText ?? formatChipCountText(host, count);
      }
    } else if (host.maxPoints > 0 && count > host.maxPoints) {
      const summary = formatChipCountSummary(count, {
        maxPoints: host.maxPoints,
        sampling: host.windowing ? 'window' : host.sampling,
        locale: host.effectiveLocale,
      });
      shown = summary.text;
      isSummarised = summary.summarised;
      countSummaryExact = summary.exact;
    } else {
      shown =
        count > host.countMax
          ? `${formatChipCountText(host, host.countMax)}+`
          : formatChipCountText(host, count);
    }
  }
  return { shown, summarised: isSummarised, exact: countSummaryExact };
}

/** Render the state message, the loading placeholder and the screen reader notes. */
function renderChipNotices(
  host: WarChipHost,
  inlineStateMessage: string | undefined,
) {
  return html`
    ${
      inlineStateMessage
        ? html`<span
            part="state-message"
            data-testid=${ifDefined(getChipTestId(host, 'stateMessage'))}
            role="status"
            aria-live="polite"
            >${inlineStateMessage}</span
          >`
        : nothing
    }
    ${
      hasChipLoadingFeature(host)
        ? html`<span
            part="feature-placeholder"
            data-testid=${ifDefined(getChipTestId(host, 'featurePlaceholder'))}
            role="status"
            aria-live="polite"
            >Loading…</span
          >`
        : nothing
    }
    ${
      host.reason && (isChipDisabled(host) || host.isReadonly)
        ? html`<span class="sr-only"> (${host.reason})</span>`
        : nothing
    }
    ${
      host.error ? html`<span class="sr-only"> (${host.error})</span>` : nothing
    }
  `;
}

/** Render the count badge and its exact total when the count was summarised. */
function renderChipCount(
  host: WarChipHost,
  count: number | undefined,
  display: { shown?: string; summarised: boolean; exact?: string },
) {
  return html`
    ${
      display.shown !== undefined && count !== undefined
        ? html`<span
              part="count"
              data-testid=${ifDefined(getChipTestId(host, 'count'))}
              ?data-summarised=${display.summarised}
              title=${getChipMessage(host, 'items', { count })}
              >${display.shown}</span
            >${
              display.summarised && display.exact
                ? html`<span class="sr-only"> (${display.exact} total)</span>`
                : nothing
            }`
        : nothing
    }
  `;
}

/** Get the text shown when the label is empty: invalid, empty or loading content. */
function getChipFallbackText(
  host: WarChipHost,
  health: ReturnType<typeof getChipHealth>,
): string {
  if (health === 'invalid' && host.invalidContent) return host.invalidContent;
  if (health === 'empty' && host.emptyContent) return host.emptyContent;
  return health === 'loading' ? 'Loading…' : '';
}

/** Apply abbreviation and pseudo-locale to the label text before it is shown. */
function formatChipDisplayLabel(host: WarChipHost, text: string): string {
  const displayedLabel =
    host.abbreviate && host.abbreviate > 0
      ? abbreviateChipLabel(text, host.abbreviate, host.effectiveLocale)
      : text;
  return host.pseudoLocale ? toPseudoLocale(displayedLabel) : displayedLabel;
}

/** Get the inline invalid or partial data message shown next to the label. */
function getChipInlineMessage(
  host: WarChipHost,
  health: ReturnType<typeof getChipHealth>,
  hasText: boolean,
): string | undefined {
  if (health === 'invalid' && host.invalidContent && hasText)
    return host.invalidContent;
  return health === 'partial'
    ? (host.partialContent ?? 'Partial data')
    : undefined;
}

/** Render the label, the secondary line and the status text for screen readers. */
function renderChipContent(
  host: WarChipHost,
  text: string,
  statusText: string | undefined,
  showStatusText: boolean,
  finalLabel: string,
) {
  const formattedDate = getChipFormattedDate(host);
  return html`
    <span part="content">
      <span
        part="label"
        data-testid=${ifDefined(getChipTestId(host, 'label'))}
        title=${ifDefined(host.tooltip ? undefined : text || undefined)}
        dir=${ifDefined(host.bidi === 'none' ? undefined : 'auto')}
        data-bidi=${host.bidi}
        >${
          showStatusText && host.label
            ? html`<span class="sr-only">${statusText}: </span>`
            : nothing
        }<slot name="label">${finalLabel}</slot><slot></slot
      ></span>
      ${
        host.compact
          ? nothing
          : html`<span part="secondary"
              ><slot name="secondary">${formattedDate ?? ''}</slot></span
            >`
      }
    </span>
  `;
}

/** Render chip contents. */
export function renderChipContents(host: WarChipHost) {
  const statusName = host.status;
  const statusText = statusName
    ? getChipMessage(
        host,
        `status${statusName[0]?.toUpperCase()}${statusName.slice(1)}`,
      )
    : undefined;
  const formattedLabel = formatChipLabelText(host);
  const health = getChipHealth(host);
  const fallbackText = getChipFallbackText(host, health);
  const text = formattedLabel || statusText || fallbackText;
  const showStatusText =
    statusName !== undefined &&
    ![statusName, statusText?.toLowerCase()].includes(host.label.toLowerCase());
  const count = host.count;
  const finalLabel = formatChipDisplayLabel(host, text);
  const display = resolveChipCountDisplay(host, count);
  const inlineStateMessage = getChipInlineMessage(
    host,
    health,
    Boolean(formattedLabel || statusText),
  );
  return html`
    ${renderChipLeading(host)}
    ${renderChipContent(host, text, statusText, showStatusText, finalLabel)}
    ${
      host.compact
        ? nothing
        : html`<span part="trailing"><slot name="trailing"></slot></span>`
    }
    ${renderChipNotices(host, inlineStateMessage)}
    ${renderChipCount(host, count, display)}
  `;
}
