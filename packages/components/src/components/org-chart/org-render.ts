import type { OrgLayout, WarOrgChartPlaced } from './org-layout.js';
import { svg, type SVGTemplateResult } from 'lit';
import { type ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { connectorPath, layoutOrgChart } from './org-layout.js';
import type { OrgChartHost } from './org-host.js';
import type * as DecorationsModule from './features/decorations.js';
import type * as PanelsModule from './features/panels.js';

type Decorations = typeof DecorationsModule;
type Panels = typeof PanelsModule;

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

/** Renders the hierarchical connector paths between placed cards. */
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
  return edges;
}

/** Executes draw for WarOrgChart. */
export function renderChart(host: OrgChartHost, marks: WarChartMark[], box: ChartBox,): SVGTemplateResult[] {
  const layout = host.layout ?? { placed: [], width: 0, height: 0 };
  const rtl = host.direction === 'rtl';
  const base = host.top[0]?.depth ?? 0;
  const z = host.effectiveZoom();
  const [ox, oy] = host.origin();
  const tx = ox + (host.autoFit ? 0 : host.pan[0]);
  const ty = oy + (host.autoFit ? 0 : host.pan[1]) + host.stripHeight();
  const at = new Map(layout.placed.map((p) => [p.node.key, p]));
  const edges = renderOrgConnectors(host, layout, at, base, rtl);
  const extras = host.feature<Decorations>('decorations');
  const dotted = extras?.renderDottedLinks(host, at) ?? [];
  const { bands = [], regions = [] } = extras?.renderBandsAndGroups(host, layout, base) ?? {};
  const cards = marks.flatMap((mark, i) => {
    const p = at.get(mark.key);
    return p ? [host.mark(mark, i, host.renderCard(mark, i, p, z))] : [];
  });
  const out: SVGTemplateResult[] = [
    svg`<rect width=${box.width} height=${box.height} fill="transparent" style="cursor:${host.dragging ? 'grabbing' : 'grab'}" @pointerdown=${(e: PointerEvent) => host.onPan(e)}></rect>`,
    svg`<g style="transform:translate(${tx}px,${ty}px) scale(${z});transform-origin:0 0;${host.animated ? 'transition:transform .35s ease' : ''}">${bands}${regions}${edges}${dotted}${cards}</g>`,
  ];
  const panels = host.feature<Panels>('panels');
  if (panels) out.push(...panels.renderPanels(host, box));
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
  if (host.breadcrumbs && panels) out.push(panels.renderCrumbs(host));
  return out;
}

// The old names stay importable from this path (deep imports of `./components/*`).
export { renderChart as draw };
export {
  renderSummary as summaryView,
  renderDetail as detailView,
  renderTourNote as tourView,
  renderCrumbs as crumbs,
} from './features/panels.js';
