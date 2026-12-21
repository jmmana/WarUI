import { html, nothing, type TemplateResult } from 'lit';
import { formatDetails, text } from './result-page-format.js';
import type { ResultPageHost } from './result-page-host.js';
import type { WarResultPageMessages } from './result-page-messages.js';
import type { WarResultPageMeta, WarResultPageStatus } from './result-page-types.js';

/** What the page template shows, resolved from the element state. */
export interface ResultPageView {
  status: WarResultPageStatus;
  strings: WarResultPageMessages;
  heading: string;
  code: string;
  subtitle: string;
  details: string;
  level: number;
  meta: readonly WarResultPageMeta[];
}

/** Resolves the strings, heading level and rows the template shows. @exception default-path */
export function resolveResultPageView(host: ResultPageHost): ResultPageView {
  const preset = host.presetConfig;
  const strings = host.strings;
  const heading =
    text(host.heading) || (preset ? text(strings[preset.key]) : '');
  const level = Math.min(6, Math.max(1, Math.trunc(host.headingLevel) || 2));
  const meta: readonly WarResultPageMeta[] = Array.isArray(host.meta)
    ? (host.meta as WarResultPageMeta[]).filter(
        (row) => row && text(row.label),
      )
    : [];
  return {
    status: host.resolvedStatus,
    strings,
    heading,
    code: text(host.code) || preset?.code || '',
    subtitle: text(host.subtitle),
    details: formatDetails(host.details),
    level,
    meta,
  };
}

/** Renders the reference code and its optional copy button. @exception default-path */
export function renderCodeRow(host: ResultPageHost, view: ResultPageView): TemplateResult | typeof nothing {
  const { code, strings } = view;
  if (!code) return nothing;
  return html`<div class="code-row">
    <bdi class="code" part="code" dir="ltr" data-war-code>${code}</bdi>
    ${
      host.copyableCode
        ? html`<button
            type="button"
            class="copy"
            part="copy"
            data-war-copy
            @click=${() => void host.copyCode()}
          >
            ${host.copied ? strings.copied : strings.copy}
          </button>`
        : nothing
    }
  </div>`;
}

/** Renders the live message: code row, heading and subtitle. @exception default-path */
export function renderMessage(host: ResultPageHost, view: ResultPageView): TemplateResult {
  const { status, strings, heading, subtitle, level } = view;
  return html`<div
    class="message"
    role=${
      host.live === 'off' ? nothing : status === 'error' ? 'alert' : 'status'
    }
  >
    <span class="sr">${strings[status]}</span>
    ${renderCodeRow(host, view)}
    ${
      heading
        ? html`<div
            class="heading"
            part="heading"
            id=${`${host.uid}-heading`}
            role="heading"
            aria-level=${level}
            tabindex="-1"
            dir="auto"
          >
            ${heading}
          </div>`
        : nothing
    }
    ${
      subtitle
        ? html`<p class="subtitle" part="subtitle" dir="auto">${subtitle}</p>`
        : nothing
    }
  </div>`;
}

/** Renders the whole page section around the slots. @exception default-path */
export function renderResultPage(host: ResultPageHost): TemplateResult {
  const view = resolveResultPageView(host);
  const { status, strings, heading } = view;
  return html`<section
    class="base"
    part="base"
    aria-label=${host.label || nothing}
    aria-labelledby=${!host.label && heading ? `${host.uid}-heading` : nothing}
    data-war-result=${status}
  >
    ${host.renderIcon(status)}
    <div class="content">
      ${renderMessage(host, view)}
      <slot></slot>
      ${host.renderFeature('meta', view.meta)}
      <slot name="extra"></slot>
      <div class="actions" part="actions">
        ${host.renderFeature('actions', host.actionList)}
        <slot name="actions"></slot>
      </div>
      ${host.renderFeature('details', view.details, host.uid, strings.details)}
    </div>
    <span class="sr" role="status">${host.copied ? strings.copied : ''}</span>
  </section>`;
}
