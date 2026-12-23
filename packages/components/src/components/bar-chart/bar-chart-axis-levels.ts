/** Hierarchy level labels of the `war-bar-chart` category axis. */
import { renderSvgTitle } from '../../base/svg-title.js';
import { nothing, svg } from 'lit';

import { CHAR } from './bar-chart-axis-metrics.js';
import type { AxisGroup } from './bar-chart-axis.js';

import { renderMark } from './bar-chart-axis-frame.js';

import type { AxisFrame } from './bar-chart-axis-frame.js';

/** Renders the label of one hierarchy group with its separator. */
export function renderGroup(f: AxisFrame, g: AxisGroup, depth: number) {
  const { c, edge, outward } = f;
  const { axis, horizontal } = c;
  const levelSize = horizontal ? 70 : 20;
  const level = axis.levels![g.level]!;
  if (level.visible === false) return nothing;
  const first = c.bandStart(g.from);
  const last = c.bandStart(g.to - 1);
  const start = Math.min(first, last);
  const span = Math.abs(last - first) + c.band;
  if (span < (level.minSpan ?? 0)) return nothing;
  const shut = c.collapsed.includes(g.path);
  const name = level.formatter?.(g.name) ?? g.name;
  const text = `${level.collapsible ? (shut ? '▸ ' : '▾ ') : ''}${name}`;
  const chars = Math.max(2, Math.floor((horizontal ? levelSize : span) / CHAR));
  const shown = text.length > chars ? `${text.slice(0, chars - 1)}…` : text;
  const offset = depth + g.level * levelSize + levelSize / 2 + 4;
  const middle = start + span / 2;
  const flip = level.collapsible ? () => c.toggle(g.path) : undefined;
  return svg`<g class="level-label ${level.collapsible ? 'interactive' : ''}"
      data-path=${g.path} role=${level.collapsible ? 'button' : nothing}
      tabindex=${level.collapsible ? 0 : nothing}
      aria-expanded=${level.collapsible ? String(!shut) : nothing}
      aria-label=${level.collapsible ? name : nothing}
      @click=${flip}
      @keydown=${(e: KeyboardEvent) => {
        if (!flip || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        e.stopPropagation();
        flip();
      }}>
      <text x=${horizontal ? edge + outward * offset : middle}
        y=${horizontal ? middle : edge + outward * offset}
        text-anchor="middle" dominant-baseline="middle">${
          shown === text ? nothing : renderSvgTitle(name)
        }${shown}</text>
      ${
        level.separator === false
          ? nothing
          : renderMark(
              f,
              start,
              edge,
              edge + outward * (offset + levelSize / 2),
              'axis level-separator',
            )
      }
    </g>`;
}
