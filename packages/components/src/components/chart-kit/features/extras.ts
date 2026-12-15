/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment */
import { html, nothing } from 'lit';

type Host = Record<string, any>;

/** Lineage line, top list, insights and details under the chart. */
export function render(host: Host, box: unknown) {
  const hovered: string[] =
    host.lineage && host.active ? host.pathOf(host.active) : [];
  const chosen = host.nodes.get(host.selected.at(-1) ?? '');
  return html`${
    host.lineage
      ? html`<p part="lineage" style=${box}>${hovered.join(' › ') || '–'}</p>`
      : nothing
  }${
    host.topList
      ? html`<ol part="top-list" style=${box}>
          ${host.top(host.topList).map(
            (n: any) =>
              html`<li>
                <bdi>${n.label}: ${host.formatValue(n.value)}</bdi>
              </li>`,
          )}
        </ol>`
      : nothing
  }${
    host.insights
      ? html`<ul part="insights" style=${box}>
          ${host.getInsights().map((line: string) => html`<li>${line}</li>`)}
        </ul>`
      : nothing
  }${
    host.details && chosen
      ? html`<dl part="details" style=${box}>
          ${[
            ['Path', host.pathOf(chosen.key).join(' › ')],
            [host.text.value, host.formatValue(chosen.value)],
            ...Object.entries((chosen.raw ?? {}) as Record<string, unknown>)
              .filter(([, v]) => typeof v !== 'object')
              .map(([k, v]) => [k, String(v as string)]),
          ].map(
            ([k, v]) =>
              html`<dt class="strong">${k}</dt>
                <dd><bdi>${v}</bdi></dd>`,
          )}
        </dl>`
      : nothing
  }`;
}
