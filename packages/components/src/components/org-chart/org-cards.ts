import { svg, type SVGTemplateResult } from 'lit';
import { field } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { warOrgChartLabelBox, type WarOrgChartPlaced } from './org-layout.js';
import type { WarOrgChartNode } from './org-tree.js';
import { str, initials, clip } from './org-constants.js';
import type { OrgChartHost } from './org-host.js';
import type { WarOrgChart } from './war-org-chart.js';

/** Executes sizeOf for WarOrgChart. */
export function sizeOf(host: OrgChartHost, node: WarOrgChartNode): { width: number; height: number } {
  const lines = host.lines(node);
  const longest = Math.max(...lines.map((l) => l.length), 4);
  const width =
    host.sizeMode === 'content'
      ? Math.min(280, Math.max(110, longest * 6.6 + 64))
      : host.nodeWidth;
  const base =
    host.shape === 'box'
      ? { width: host.nodeHeight + 24, height: host.nodeHeight + 24 }
      : { width, height: host.nodeHeight };
  return warOrgChartLabelBox(
    lines,
    host.writingMode.startsWith('vertical') ? 'vertical' : 'horizontal',
    host.lineHeight,
    base,
  );
}

/** Executes lines for WarOrgChart. */
export function lines(host: OrgChartHost, node: WarOrgChartNode): string[] {
  if (host.nodeTemplate) return host.nodeTemplate(node.raw);
  const extra = (host.fields ?? []).map((f) => str(field(node.raw, f)));
  const tags = host.tagsOf(node).join(' · ');
  const assistants = host.getAssistants(node.key).map((k) =>
    host.nameOf(host.node(k)!),
  );
  const next = (host.successors?.[node.key] ?? []).map(
    (k) => host.node(k) && host.nameOf(host.node(k)!),
  );
  return [
    host.nameOf(node),
    node.vacant ? 'Vacant' : host.titleOf(node),
    ...extra,
    ...(tags ? [tags] : []),
    ...(assistants.length ? [`Assistant: ${assistants.join(', ')}`] : []),
    ...(next.length ? [`Successor: ${next.join(', ')}`] : []),
  ].filter(Boolean);
}

/** Computes visual metrics, avatar placement, highlight rings, and expand state for a card. */
function computeCardMeta(host: OrgChartHost, p: WarOrgChartPlaced, zoom: number) {
  const node = p.node;
  const rtl = host.direction === 'rtl';
  const lines = host.lines(node);
  const detail = !host.lod || zoom >= host.lodThresholds[0];
  const text = !host.lod || zoom >= host.lodThresholds[1];
  const photo = host.photoField
    ? (field(node.raw, host.photoField) as string | undefined)
    : undefined;
  const badge = host.badgeField ? str(field(node.raw, host.badgeField)) : '';
  const rule = host.highlightRules?.find((r) => r.when(node.raw));
  const diff = host.diffOf(node.key);
  const span = host.spanFlag(node);
  const gap = host.successors && host.getSuccessionGaps().includes(node.key);
  const round =
    host.shape === 'pill' ? p.height / 2 : host.shape === 'box' ? 14 : 8;
  const avatarX = rtl ? p.width - 26 : 26;
  const textX = rtl ? p.width - 50 : 50;
  const vertical = host.writingMode.startsWith('vertical');
  const showAvatar = detail && host.shape !== 'box' && !vertical;
  const ring =
    rule?.color ??
    (diff
      ? `var(--war-color-${diff === 'added' ? 'success' : 'warning'})`
      : span
        ? 'var(--war-color-danger)'
        : '');
  const kids = host.reportsOf(node);
  const shown = host.shownKids(node, host.top[0]?.depth ?? 0);
  const hasMore =
    !!kids.length ||
    (!!host.hasChildrenField && !!field(node.raw, host.hasChildrenField));
  const folded = hasMore && !shown.length;
  const loading = host.loading_.has(node.key);
  return { node, rtl, lines, detail, text, photo, badge, diff, span, gap, round, avatarX, textX, vertical, showAvatar, ring, kids, shown, hasMore, folded, loading };
}

/** Renders the expand/collapse subtree toggle button on an org-chart card. */
function renderCardToggle(host: OrgChartHost, mark: WarChartMark, p: WarOrgChartPlaced, meta: ReturnType<typeof computeCardMeta>) {
  const { node, rtl, detail, hasMore, folded, loading } = meta;
  const button =
    host.expandButton && hasMore && detail
      ? svg`<g class="toggle" part="toggle" role="button" tabindex="0" aria-expanded=${String(!folded)}
          aria-label="${folded ? 'Expand' : 'Collapse'} ${mark.label}"
          transform="translate(${host.orientation === 'top-down' || host.orientation === 'bottom-up' ? (host.stackedParents.has(node.key) ? (rtl ? p.width - 12 : 12) : p.width / 2) : (host.orientation === 'start-end') !== rtl ? p.width : 0} ${host.orientation === 'bottom-up' ? 0 : host.orientation === 'top-down' ? p.height : p.height / 2})"
          @click=${(e: Event) => {
            e.stopPropagation();
            host.toggle(node.key);
          }}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation();
              e.preventDefault();
              host.toggle(node.key);
            }
          }}>
          <circle r="10" style="fill:var(--war-color-surface);stroke:${mark.color};stroke-width:1.5"></circle>
          <text text-anchor="middle" dominant-baseline="central" style="font-size:10px;fill:var(--war-color-on-surface)">${loading ? '…' : folded ? (host.showCount ? `+${Math.max(0, node.count - (node.vacant ? 0 : 1)) || ''}` : '+') : '−'}</text>
        </g>`
      : '';
  return button;
}

/** Renders stacked mini-avatars and per-node quick action buttons on a card. */
function renderCardActions(host: OrgChartHost, mark: WarChartMark, p: WarOrgChartPlaced, meta: ReturnType<typeof computeCardMeta>) {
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

/** Renders card lines, badge pill, and diff/span/succession status tags. */
function renderCardLabels(host: OrgChartHost, mark: WarChartMark, p: WarOrgChartPlaced, meta: ReturnType<typeof computeCardMeta>) {
  const { lines, detail, text, badge, diff, span, gap, textX, vertical, showAvatar, rtl } = meta;
  return svg`
    ${
      text
        ? lines.slice(0, detail ? 4 : 1).map((line, i) => {
            const shown = Math.min(lines.length, detail ? 4 : 1);
            const step = 14 * Math.max(1, host.lineHeight);
            const offset = (i - (shown - 1) / 2) * step;
            const weight = i === 0 ? 700 : 400;
            if (vertical)
              return svg`<text class="vertical-label" writing-mode="vertical-rl" part=${i === 0 ? 'node-name' : 'node-title'} aria-hidden="true" x=${p.width / 2 - offset} y=${10}
                dominant-baseline="central" style="font-size:${i === 0 ? 12 : 10.5}px;font-weight:${weight};fill:var(--war-color-on-surface);${i ? 'opacity:.75' : ''}">${clip(line, p.height - 14, i ? 5.6 : 6.4)}</text>`;
            return svg`<text part=${i === 0 ? 'node-name' : 'node-title'} aria-hidden="true" x=${showAvatar ? textX : p.width / 2} y=${p.height / 2 + offset}
                text-anchor=${showAvatar ? (rtl ? 'end' : 'start') : 'middle'} dominant-baseline="central"
                style="font-size:${i === 0 ? 12 : 10.5}px;font-weight:${weight};fill:var(--war-color-on-surface);${i ? 'opacity:.75' : ''}">${clip(line, p.width - (showAvatar ? 58 : 16), i ? 5.6 : 6.4)}</text>`;
          })
        : ''
    }
    ${
      badge && detail
        ? svg`<g aria-hidden="true" transform="translate(${rtl ? 6 : p.width - 6 - Math.max(18, badge.length * 6 + 8)} -7)"><rect width=${Math.max(18, badge.length * 6 + 8)} height="14" rx="7" style="fill:${mark.color}"></rect><text x=${Math.max(18, badge.length * 6 + 8) / 2} y="7" text-anchor="middle" dominant-baseline="central" style="font-size:9px;fill:var(--war-color-surface)">${badge}</text></g>`
        : ''
    }
    ${diff ? svg`<text aria-hidden="true" x=${p.width / 2} y="-4" text-anchor="middle" style="font-size:9px;fill:var(--war-color-on-surface)">${diff === 'added' ? 'new' : 'moved'}</text>` : ''}
    ${span ? svg`<text aria-hidden="true" x=${p.width / 2} y=${p.height + 11} text-anchor="middle" style="font-size:9px;fill:var(--war-color-danger)">${span}</text>` : ''}
    ${gap ? svg`<text aria-hidden="true" x=${p.width / 2} y=${p.height + (span ? 22 : 11)} text-anchor="middle" style="font-size:9px;fill:var(--war-color-warning)">no successor</text>` : ''}
  `;
}

/** Executes card for WarOrgChart. */
export function card(host: OrgChartHost, mark: WarChartMark, index: number, p: WarOrgChartPlaced, zoom: number,): SVGTemplateResult {
  const meta = computeCardMeta(host, p, zoom);
  const { node, rtl, photo, round, avatarX, showAvatar, ring } = meta;
  const button = renderCardToggle(host, mark, p, meta);
  const { stackedKids, actionButtons } = renderCardActions(host, mark, p, meta);
  return svg`<g part="node" style="transform:translate(${p.x}px,${p.y}px);${host.animated ? 'transition:transform .35s ease' : ''}"
      @pointerdown=${(e: PointerEvent) => host.onDrag(e, node.key)}
      @dblclick=${() => host.startEdit(node.key)}>
    <rect class="shape" width=${p.width} height=${p.height} rx=${round}
      style="fill:var(--war-color-surface);stroke:${ring || 'var(--war-color-border)'};stroke-width:${ring ? 3 : 1};${node.vacant ? 'stroke-dasharray:5 3;' : ''}${host.dragging === node.key ? 'opacity:.5;' : ''}"></rect>
    <rect width="5" height=${p.height - round} x=${rtl ? p.width - 5 : 0} y=${round / 2} style="fill:${node.vacant ? 'var(--war-color-border)' : host.fill(mark, index)}"></rect>
    ${
      showAvatar
        ? photo
          ? svg`<image href=${photo} x=${avatarX - 16} y=${p.height / 2 - 16} width="32" height="32" preserveAspectRatio="xMidYMid slice" style="clip-path:circle(50%)" aria-hidden="true"></image>`
          : svg`<g aria-hidden="true"><circle cx=${avatarX} cy=${p.height / 2} r="16" style="fill:${node.vacant ? 'var(--war-color-border)' : mark.color}"></circle><text x=${avatarX} y=${p.height / 2} text-anchor="middle" dominant-baseline="central" style="font-size:11px;fill:var(--war-color-surface)">${node.vacant ? '?' : initials(mark.label)}</text></g>`
        : ''
    }
    ${renderCardLabels(host, mark, p, meta)}
    ${stackedKids}${button}${actionButtons}
    ${
      host.editing === node.key
        ? svg`<foreignObject x="4" y=${p.height / 2 - 13} width=${p.width - 8} height="26">
            <input class="inline-edit" aria-label="Name of ${mark.label}" .value=${host.nameOf(node)}
              @pointerdown=${(e: Event) => e.stopPropagation()}
              @click=${(e: Event) => e.stopPropagation()}
              @dblclick=${(e: Event) => e.stopPropagation()}
              @keydown=${(e: KeyboardEvent) => {
                e.stopPropagation();
                if (e.key === 'Enter')
                  host.finishEdit(
                    node.key,
                    (e.target as HTMLInputElement).value,
                  );
                else if (e.key === 'Escape')
                  host.finishEdit(node.key, undefined);
              }}
              @blur=${(e: Event) =>
                host.finishEdit(
                  node.key,
                  (e.target as HTMLInputElement).value,
                )}>
          </foreignObject>`
        : ''
    }
  </g>`;
}

/** Executes diffOf for WarOrgChart. */
export function diffOf(host: OrgChartHost, key: string): 'added' | 'moved' | '' {
  if (!host.compareData) return '';
  const before = host.compareTree().nodes.get(key);
  const now = host.node(key);
  if (!before) return 'added';
  return before.parent !== now?.parent ? 'moved' : '';
}

/** Executes spanFlag for WarOrgChart. */
export function spanFlag(host: OrgChartHost, node: WarOrgChartNode): string {
  if (!host.spanLimits || !node.children.length || node.key === '__root__')
    return '';
  const [min, max] = host.spanLimits;
  return node.children.length > max
    ? `span ${node.children.length} > ${max}`
    : node.children.length < min
      ? `span ${node.children.length} < ${min}`
      : '';
}
