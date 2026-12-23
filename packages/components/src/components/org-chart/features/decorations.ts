/** Level bands, group regions, dotted relations, avatar stacks and node action buttons. */
import { renderSvgTitle } from '../../../base/svg-title.js';
import { svg } from 'lit';
import type { SVGTemplateResult } from 'lit';
import { field } from '../../chart-kit/chart-element.js';
import type { WarChartMark } from '../../chart-kit/chart-types.js';
import type { OrgLayout, WarOrgChartPlaced } from '../org-layout.js';
import type { WarOrgChartNode } from '../org-tree.js';
import { str, initials } from '../org-constants.js';
import type { OrgChartHost } from '../org-host.js';

/** What a card knows about itself that the buttons need. */
interface CardActionsMeta {
  node: WarOrgChartNode;
  rtl: boolean;
  detail: boolean;
  kids: WarOrgChartNode[];
}

/** Renders stacked mini-avatars and per-node quick action buttons on a card. */
export function renderCardActions(host: OrgChartHost, mark: WarChartMark, p: WarOrgChartPlaced, meta: CardActionsMeta) {
  const { node, rtl, detail, kids } = meta;
  const stackedKids =
    host.avatarStack && kids.length && detail
      ? kids
          .slice(0, 4)
          .map(
            (k, i) =>
              svg`<g transform="translate(${rtl ? 12 + i * 14 : p.width - 12 - i * 14} ${p.height - 10})"><circle r="8" style="fill:${mark.color};stroke:var(--war-color-surface);stroke-width:1.5"></circle><text text-anchor="middle" dominant-baseline="central" style="font-size:7px;fill:var(--war-color-surface)">${initials(host.nameOf(k))}</text></g>`,
          )
      : '';
  let actionX = 6;
  const actionButtons =
    host.nodeActions && detail
      ? host.getActionLinks(node.key).map((link) => {
          const w = link.label.length * 5.5 + 12;
          const x = actionX;
          actionX += w + 4;
          const run = (): void => {
            host.runAction(node.key, link.id);
          };
          return svg`<g class="node-action" part="node-action" role="button" tabindex="0"
            aria-label="${link.label}: ${mark.label}" transform="translate(${rtl ? p.width - x - w : x} ${p.height - 8})"
            @pointerdown=${(e: Event) => e.stopPropagation()}
            @dblclick=${(e: Event) => e.stopPropagation()}
            @click=${(e: Event) => {
              e.stopPropagation();
              run();
            }}
            @keydown=${(e: KeyboardEvent) => {
              e.stopPropagation();
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                run();
              }
            }}>
            <rect width=${w} height="16" rx="8"></rect>
            <text x=${w / 2} y="8" text-anchor="middle" dominant-baseline="central">${link.label}</text>
          </g>`;
        })
      : '';
  return { stackedKids, actionButtons };
}

/** Renders background level bands and group region enclosures behind org-chart nodes. */
export function renderBandsAndGroups(host: OrgChartHost, layout: OrgLayout, base: number) {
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

/** Dashed secondary relations between placed cards. */
export function renderDottedLinks(host: OrgChartHost, at: Map<string, WarOrgChartPlaced>): SVGTemplateResult[] {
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
      svg`<path part="link" aria-hidden="true" d="M${x1} ${y1}Q${(x1 + x2) / 2 + bend} ${(y1 + y2) / 2} ${x2} ${y2}" style="fill:none;stroke:var(--war-color-on-surface);stroke-width:1.5;stroke-dasharray:4 4;opacity:.6">${renderSvgTitle(link.label ?? 'dotted line')}</path>`,
    ];
  });
  return dotted;
}
