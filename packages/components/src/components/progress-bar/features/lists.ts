/** Step names, legend and text alternative: PROG-A03-F07, PROG-A02-F12, PROG-A07-F05, PROG-A09-F10. */
import { css, html, nothing } from 'lit';
import type { WarProgressBar } from '../war-progress-bar.js';
import {
  progressColor,
  type ProgressMarker,
  type ProgressPart,
} from '../progress-model.js';
import { list, paint } from '../progress-util.js';
import type { ProgressInternals } from './internals.js';

export const styles = css`
  .steps {
    display: flex;
    gap: var(--war-space-xs);
    margin: var(--war-space-xs) 0 0;
    padding: 0;
    list-style: none;
    font-size: var(--war-font-size-sm);
  }
  .steps li {
    flex: 1;
    min-inline-size: 0;
  }
  .steps [aria-current] {
    font-weight: var(--war-font-weight-semibold);
  }
  .swatch {
    display: inline-block;
    inline-size: 0.75em;
    block-size: 0.75em;
    margin-inline-end: var(--war-space-xs);
  }
`;

function rows(host: WarProgressBar): (readonly [string, string])[] {
  const h = host as unknown as ProgressInternals;
  const all: (readonly [string, string])[] = [
    [host.name || h.accessibleName, h.valueText],
  ];
  for (const part of list<ProgressPart>(host.segments))
    all.push([part.label ?? '', h.number(part.value)]);
  for (const marker of list<ProgressMarker>(host.markers))
    all.push([marker.label ?? '', h.number(marker.value)]);
  return all;
}

/** Renders the sortable color legend list for multi-segment progress bars. */
function renderProgressLegend(host: WarProgressBar, h: ProgressInternals, parts: ProgressPart[], entries: { part: ProgressPart; index: number }[]) {
  return (
      host.legend && parts.length
        ? html`<ul class="legend" part="legend">
            ${entries.map(
              ({ part, index }) =>
                html`<li>
                  <span
                    class="swatch"
                    ${paint({
                      'background-color': progressColor(part.color, index),
                    })}
                  ></span>
                  <bdi>${part.label}</bdi> ${h.number(part.value)}
                </li>`,
            )}
          </ul>`
        : nothing
    );
}

/** Renders an accessible screen-reader table summarizing progress values, segments, and markers. */
function renderProgressDataTable(host: WarProgressBar, h: ProgressInternals) {
  return (
      host.textAlternative
        ? html`<table class="sr-only">
            <caption>
              ${h.text('progressBarData')}
            </caption>
            <tr>
              <th>${h.text('progressBarName')}</th>
              <th>${h.text('progressBarAmount')}</th>
            </tr>
            ${rows(host).map(
              ([name, value]) =>
                html`<tr>
                  <th scope="row">${name}</th>
                  <td>${value}</td>
                </tr>`,
            )}
          </table>`
        : nothing
    );
}

export function render(host: WarProgressBar) {
  const h = host as unknown as ProgressInternals;
  const steps = list<ProgressPart>(host.steps);
  const parts = list<ProgressPart>(host.segments);
  const entries = parts.map((part, index) => ({ part, index }));
  if (host.sortLegend) {
    const collator = new Intl.Collator(h.localize.locale, { numeric: true });
    entries.sort((a, b) =>
      collator.compare(a.part.label ?? '', b.part.label ?? ''),
    );
  }
  return html`
    ${
      steps.some((s) => s.label)
        ? html`<ol class="steps">
            ${steps.map(
              (item, index) =>
                html`<li
                  aria-current=${index + 1 === host.currentStep ? 'step' : nothing}
                >
                  <bdi>${item.label}</bdi>
                  <small>${item.description}</small>
                </li>`,
            )}
          </ol>`
        : nothing
    }
    ${renderProgressLegend(host, h, parts, entries)}
    ${renderProgressDataTable(host, h)}
  `;
}
