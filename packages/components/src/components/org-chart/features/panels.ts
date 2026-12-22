/** Summary strip, detail panel, tour note and breadcrumbs. */
import { svg, type SVGTemplateResult } from 'lit';
import { field, type ChartBox } from '../../chart-kit/chart-element.js';
import { chainOf } from '../org-tree.js';
import type { WarOrgChartSummaryItem } from '../org-types.js';
import { str, clip } from '../org-constants.js';
import type { OrgChartHost } from '../org-host.js';

/** The panels that are switched on, in painting order. */
export function renderPanels(host: OrgChartHost, box: ChartBox): SVGTemplateResult[] {
  const out: SVGTemplateResult[] = [];
  if (host.summary) out.push(renderSummary(host, box));
  if (host.detailPanel && host.selected[0]) {
    const panel = renderDetail(host, host.selected[0], box);
    if (panel) out.push(panel);
  }
  if (host.tourIndex >= 0) out.push(renderTourNote(host, box));
  return out;
}

/** Renders the strip of totals. */
export function renderSummary(host: OrgChartHost, box: ChartBox): SVGTemplateResult {
  const totals = host.getSummary();
  const labels: Record<WarOrgChartSummaryItem, string> = {
    people: 'People',
    vacant: 'Vacant',
    levels: 'Levels',
    span: 'Widest span',
  };
  const items = host.summaryItems ?? ['people', 'vacant', 'levels', 'span'];
  const width = Math.min(130, (box.width - 16) / Math.max(1, items.length));
  return svg`<g part="summary" role="group" aria-label="Summary">${items.map(
    (item, i) =>
      svg`<g transform="translate(${8 + i * width} 4)"><rect width=${width - 6} height="20" rx="4" style="fill:var(--war-color-on-surface);fill-opacity:.06"></rect>
        <text x="6" y="14" style="font-size:10px;fill:var(--war-color-on-surface)">${labels[item]}: <tspan style="font-weight:700">${totals[item]}</tspan></text></g>`,
  )}</g>`;
}

/** Renders the details of one node. */
export function renderDetail(host: OrgChartHost, key: string, box: ChartBox,): SVGTemplateResult | undefined {
  const node = host.node(key);
  if (!node) return undefined;
  const boss = node.parent ? host.node(node.parent) : undefined;
  const lines = host.detailTemplate
    ? host.detailTemplate(node.raw)
    : [
        host.nameOf(node),
        node.vacant ? 'Vacant position' : host.titleOf(node),
        ...(host.fields ?? []).map((f) => `${f}: ${str(field(node.raw, f))}`),
        boss && boss.key !== '__root__'
          ? `Reports to ${host.nameOf(boss)}`
          : 'Top of the chart',
        `${host.reportsOf(node).length} direct reports, ${Math.max(0, node.count - 1)} in all`,
        ...host.getActionLinks(key).map(
          (link) => `${link.label}: ${link.href}`,
        ),
      ];
  const shown = lines.filter(Boolean).slice(0, 8);
  const height = 12 + shown.length * 15;
  return svg`<g part="detail" role="region" aria-label=${`Details of ${host.nameOf(node)}`} transform="translate(8 ${box.height - height - 8})">
    <rect width="230" height=${height} rx="6" style="fill:var(--war-color-surface);stroke:var(--war-color-border)"></rect>
    ${shown.map((line, i) => svg`<text x="10" y=${18 + i * 15} style="font-size:${i ? 10.5 : 12}px;font-weight:${i ? 400 : 700};fill:var(--war-color-on-surface)">${clip(line, 214, i ? 5.6 : 6.4)}</text>`)}</g>`;
}

/** Renders the note of the current tour step. */
export function renderTourNote(host: OrgChartHost, box: ChartBox): SVGTemplateResult {
  const step = host.tourSteps[host.tourIndex]!;
  const label = `${host.tourIndex + 1} of ${host.tourSteps.length}: ${step.text ?? host.nameOf(host.node(step.key)!)}`;
  return svg`<g part="tour" role="status" transform="translate(8 ${box.height - 30})">
    <rect width=${Math.min(box.width - 16, label.length * 6.2 + 20)} height="22" rx="6" style="fill:var(--war-color-primary)"></rect>
    <text x="10" y="15" style="font-size:11px;fill:var(--war-color-surface)">${label}</text></g>`;
}

/** Renders the breadcrumb trail to the shown branch. */
export function renderCrumbs(host: OrgChartHost): SVGTemplateResult {
  const chain = host.rootId ? chainOf(host.tree, host.rootId).reverse() : [];
  const trail = ['', ...chain];
  let x = 8;
  return svg`<g part="breadcrumb">${trail.map((key, i) => {
    const label = key ? host.nameOf(host.node(key)!) : 'All';
    const at = x;
    x += label.length * 6.4 + 20;
    return svg`<g role="button" tabindex="0" aria-label=${`Show ${label}`} transform="translate(${at} 14)" style="cursor:pointer"
      @click=${(e: Event) => {
        e.stopPropagation();
        host.setRoot(key);
      }}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.stopPropagation();
          e.preventDefault();
          host.setRoot(key);
        }
      }}>
      <text style="font-size:11px;fill:var(--war-color-on-surface);text-decoration:${i === trail.length - 1 ? 'none' : 'underline'}">${label}${i < trail.length - 1 ? ' ›' : ''}</text></g>`;
  })}</g>`;
}
