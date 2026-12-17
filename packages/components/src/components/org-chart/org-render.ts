import type { OrgLayout, WarOrgChartPlaced } from './org-layout.js';
import { svg, type SVGTemplateResult } from 'lit';
import { field, type ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { connectorPath, layoutOrgChart } from './org-layout.js';
import { chainOf } from './org-tree.js';
import type { WarOrgChartSummaryItem } from './org-types.js';
import { str, clip } from './org-constants.js';
import type { OrgChartHost } from './org-host.js';
import type { WarOrgChart } from './war-org-chart.js';

/** Executes plan for WarOrgChart. */
export function plan(host: OrgChartHost): void {
  const keys = new Set(host.visible().map((m) => m.key));
  const base = host.top[0]?.depth ?? 0;
  const layout = layoutOrgChart(
    host.top.filter((n) => keys.has(n.key)),
    {
      orientation: host.orientation,
      rtl: host.direction === 'rtl',
      siblingGap: host.siblingGap,
      levelGap: host.levelGap,
      childLayout: host.childLayout,
      overrides: host.layoutOverride ?? {},
      parentAlign: host.parentAlign,
      size: (n) => host.sizeOf(n),
      kids: (n) => host.shownKids(n, base).filter((k) => keys.has(k.key)),
      padding: 24,
      radial: host.layoutMode === 'radial',
    },
  );
  host.layout = layout;
  host.stackedParents = new Set(
    layout.placed.flatMap((p) =>
      p.stacked && p.node.parent ? [p.node.parent] : [],
    ),
  );
}

/** Executes stripHeight for WarOrgChart. */
export function stripHeight(host: OrgChartHost): number {
  return host.summary ? 26 : 0;
}

/** Executes effectiveZoomRaw for WarOrgChart. */
export function effectiveZoomRaw(host: OrgChartHost): number {
  return host.autoFit ? 1 : host.zoom;
}

/** Renders hierarchical connector paths and dotted matrix links between placed cards. */
function renderOrgConnectors(host: OrgChartHost, layout: OrgLayout, at: Map<string, WarOrgChartPlaced>, base: number, rtl: boolean) {
  const lit = host.highlightKeys;
  const edges = layout.placed.flatMap((p) =>
    host.shownKids(p.node, base)
      .filter((k) => at.has(k.key))
      .map((k) => {
        const child = at.get(k.key)!;
        const hot = lit.includes(p.node.key) && lit.includes(k.key);
        return svg`<path part="connector" aria-hidden="true" d=${connectorPath(p, child, host.layoutMode === 'radial' ? 'straight' : host.connectorStyle, host.orientation, rtl)}
          style="fill:none;stroke:${hot ? 'var(--war-color-primary)' : 'var(--war-color-border)'};stroke-width:${hot ? 3 : 1.5}"></path>`;
      }),
  );
  const dotted = (host.links ?? []).flatMap((link) => {
    const a = at.get(link.from);
    const b = at.get(link.to);
    if (!a || !b) return [];
    const [x1, y1, x2, y2] = [
      a.x + a.width / 2,
      a.y + a.height / 2,
      b.x + b.width / 2,
      b.y + b.height / 2,
    ];
    const bend = Math.max(30, Math.abs(x2 - x1) * 0.25);
    return [
      svg`<path part="link" aria-hidden="true" d="M${x1} ${y1}Q${(x1 + x2) / 2 + bend} ${(y1 + y2) / 2} ${x2} ${y2}" style="fill:none;stroke:var(--war-color-on-surface);stroke-width:1.5;stroke-dasharray:4 4;opacity:.6"><title>${link.label ?? 'dotted line'}</title></path>`,
    ];
  });
  return { edges, dotted };
}

/** Renders background level bands and group region enclosures behind org-chart nodes. */
function renderOrgBandsAndGroups(host: OrgChartHost, layout: OrgLayout, base: number) {
  const bands = host.levelBands
    ? [...new Set(layout.placed.map((p) => p.node.depth))].map((level) => {
        const row = layout.placed.filter(
          (p) => p.node.depth === level && !p.stacked,
        );
        const vertical =
          host.orientation === 'top-down' || host.orientation === 'bottom-up';
        const start =
          Math.min(...row.map((p) => (vertical ? p.y : p.x))) - 12;
        const end =
          Math.max(
            ...row.map((p) => (vertical ? p.y + p.height : p.x + p.width)),
          ) + 12;
        const name =
          host.levelNames?.[level - base] ?? `Level ${level - base + 1}`;
        return svg`<g part="band" aria-hidden="true"><rect x=${vertical ? 0 : start} y=${vertical ? start : 0} width=${vertical ? layout.width : end - start} height=${vertical ? end - start : layout.height} style="fill:var(--war-color-on-surface);opacity:${(level - base) % 2 ? 0.07 : 0.02}"></rect>
          <text x=${vertical ? 4 : start + 4} y=${vertical ? start + 10 : 10} style="font-size:9px;fill:var(--war-color-on-surface);opacity:.6">${name}</text></g>`;
      })
    : [];
  const regions = host.groupField
    ? [
        ...new Set(
          layout.placed.map((p) => str(field(p.node.raw, host.groupField))),
        ),
      ]
        .filter(Boolean)
        .map((name) => {
          const mine = layout.placed.filter(
            (p) => str(field(p.node.raw, host.groupField)) === name,
          );
          const x1 = Math.min(...mine.map((p) => p.x)) - 10;
          const y1 = Math.min(...mine.map((p) => p.y)) - 18;
          const x2 = Math.max(...mine.map((p) => p.x + p.width)) + 10;
          const y2 = Math.max(...mine.map((p) => p.y + p.height)) + 10;
          return svg`<g part="group" role="group" aria-label=${`Group ${name}`}>
            <rect x=${x1} y=${y1} width=${x2 - x1} height=${y2 - y1} rx="10" style="fill:var(--war-color-on-surface);fill-opacity:.04;stroke:var(--war-color-border);stroke-width:1.5;stroke-dasharray:6 4"></rect>
            <text x=${x1 + 8} y=${y1 + 12} style="font-size:10px;font-weight:700;fill:var(--war-color-on-surface);opacity:.7">${name}</text></g>`;
        })
    : [];
  return { bands, regions };
}

/** Executes draw for WarOrgChart. */
export function draw(host: OrgChartHost, marks: WarChartMark[], box: ChartBox,): SVGTemplateResult[] {
  const layout = host.layout ?? { placed: [], width: 0, height: 0 };
  const rtl = host.direction === 'rtl';
  const base = host.top[0]?.depth ?? 0;
  const z = host.effectiveZoom();
  const [ox, oy] = host.origin();
  const tx = ox + (host.autoFit ? 0 : host.pan[0]);
  const ty = oy + (host.autoFit ? 0 : host.pan[1]) + host.stripHeight();
  const at = new Map(layout.placed.map((p) => [p.node.key, p]));
  const { edges, dotted } = renderOrgConnectors(host, layout, at, base, rtl);
  const { bands, regions } = renderOrgBandsAndGroups(host, layout, base);
  const cards = marks.flatMap((mark, i) => {
    const p = at.get(mark.key);
    return p ? [host.mark(mark, i, host.card(mark, i, p, z))] : [];
  });
  const out: SVGTemplateResult[] = [
    svg`<rect width=${box.width} height=${box.height} fill="transparent" style="cursor:${host.dragging ? 'grabbing' : 'grab'}" @pointerdown=${(e: PointerEvent) => host.onPan(e)}></rect>`,
    svg`<g style="transform:translate(${tx}px,${ty}px) scale(${z});transform-origin:0 0;${host.animated ? 'transition:transform .35s ease' : ''}">${bands}${regions}${edges}${dotted}${cards}</g>`,
  ];
  if (host.summary) out.push(host.summaryView(box));
  if (host.detailPanel && host.selected[0]) {
    const panel = host.detailView(host.selected[0], box);
    if (panel) out.push(panel);
  }
  if (host.tourIndex >= 0) out.push(host.tourView(box));
  if (host.controls)
    out.push(host.renderFeature('controls', box) as SVGTemplateResult);
  if (host.minimap)
    out.push(
      host.renderFeature(
        'minimap',
        layout,
        box,
        z,
        tx,
        ty,
      ) as SVGTemplateResult,
    );
  if (host.breadcrumbs) out.push(host.crumbs());
  return out;
}

/** Executes summaryView for WarOrgChart. */
export function summaryView(host: OrgChartHost, box: ChartBox): SVGTemplateResult {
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

/** Executes detailView for WarOrgChart. */
export function detailView(host: OrgChartHost, key: string, box: ChartBox,): SVGTemplateResult | undefined {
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

/** Executes tourView for WarOrgChart. */
export function tourView(host: OrgChartHost, box: ChartBox): SVGTemplateResult {
  const step = host.tourSteps[host.tourIndex]!;
  const label = `${host.tourIndex + 1} of ${host.tourSteps.length}: ${step.text ?? host.nameOf(host.node(step.key)!)}`;
  return svg`<g part="tour" role="status" transform="translate(8 ${box.height - 30})">
    <rect width=${Math.min(box.width - 16, label.length * 6.2 + 20)} height="22" rx="6" style="fill:var(--war-color-primary)"></rect>
    <text x="10" y="15" style="font-size:11px;fill:var(--war-color-surface)">${label}</text></g>`;
}

/** Executes crumbs for WarOrgChart. */
export function crumbs(host: OrgChartHost): SVGTemplateResult {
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
