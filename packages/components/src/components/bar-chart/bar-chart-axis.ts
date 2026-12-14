/** Category axis of `war-bar-chart`: wrapping, staggering, overlap, levels. */
import { nothing, svg } from 'lit';
import { readPath } from './bar-chart-layout.js';
import type {
  WarBarChartCategoryAxis,
  WarBarChartRow,
} from './bar-chart-types.js';

/** Estimated width of one character, in pixels. */
export const CHAR = 7;
const LINE = 14;

/** Merges the `responsive` rules that match a width; the narrowest wins. */
export function responsiveAxis(
  axis: WarBarChartCategoryAxis,
  width: number,
): WarBarChartCategoryAxis {
  return [...(axis.responsive ?? [])]
    .sort((a, b) => b.maxWidth - a.maxWidth)
    .filter((rule) => width <= rule.maxWidth)
    .reduce<WarBarChartCategoryAxis>(
      (merged, rule) => ({ ...merged, ...rule.options }),
      axis,
    );
}

/** Splits text into user-perceived characters, so a cut never breaks a cluster. */
export function graphemes(text: string): string[] {
  return typeof Intl.Segmenter === 'function'
    ? [
        ...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(
          text,
        ),
      ].map((part) => part.segment)
    : [...text];
}

/** Cuts text to `limit` characters with an ellipsis at the logical end. */
export function cutText(text: string, limit: number): string {
  const parts = graphemes(text);
  return parts.length > limit
    ? `${parts.slice(0, Math.max(0, limit - 1)).join('')}…`
    : text;
}

/** Word pieces of a long word without spaces (Thai, Chinese, Japanese) at dictionary boundaries. */
function pieces(word: string): string[] {
  if (typeof Intl.Segmenter !== 'function') return [word];
  const found = [
    ...new Intl.Segmenter(undefined, { granularity: 'word' }).segment(word),
  ].map((part) => part.segment);
  return found.length > 1 ? found : [word];
}

/** Splits a label into lines of at most `chars` characters. */
export function wrapLabel(text: string, chars: number, maxLines = 3): string[] {
  const lines: string[] = [];
  const size = (value: string) => graphemes(value).length;
  for (const paragraph of text.split('\n')) {
    let line = '';
    const add = (word: string, glue: string) => {
      if (!line) line = word;
      else if (size(line) + size(word) < chars) line += glue + word;
      else {
        lines.push(line);
        line = word;
      }
    };
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      // A word too long for a line breaks only at its own word boundaries.
      if (size(word) > chars) {
        const parts = pieces(word);
        if (parts.length > 1) {
          parts.forEach((part) => add(part, ''));
          continue;
        }
      }
      add(word, ' ');
    }
    lines.push(line);
  }
  const clipped = lines.slice(0, Math.max(1, maxLines));
  if (lines.length > clipped.length) clipped[clipped.length - 1] += '…';
  return clipped.map((line) => cutText(line, chars));
}

export interface AxisPlan {
  /** Lines of every label. */
  lines: string[][];
  rows: number;
  rotation: number;
  hidden: Set<number>;
  /** Strategy of the `overlap` chain that was applied. */
  strategy?: string;
  /** Height of the labels below a vertical chart. */
  height: number;
}

/** Decides how the labels are laid out for a band of `band` pixels. */
/** Folds the grouped `labels` settings into the flat axis options. */
export function labelOptions(
  axis: WarBarChartCategoryAxis,
): WarBarChartCategoryAxis {
  const l = axis.labels;
  if (!l) return axis;
  const overlap =
    l.strategies ??
    (l.overflow === 'rotate'
      ? ['rotate' as const]
      : l.overflow === 'hide'
        ? ['hide' as const]
        : undefined);
  return {
    ...axis,
    ...(overlap && { overlap }),
    ...(l.overflow === 'wrap' && { wrap: true }),
    ...(l.minGap !== undefined && { minGap: l.minGap }),
    ...(l.maxWidth !== undefined && { maxWidth: l.maxWidth }),
    ...(l.maxLines !== undefined && { maxLines: l.maxLines }),
    ...(l.truncate === false && { maxWidth: undefined }),
  };
}

export function planAxis(
  texts: readonly string[],
  options: WarBarChartCategoryAxis,
  band: number,
  horizontal: boolean,
): AxisPlan {
  const axis = labelOptions(options);
  const gap = axis.minGap ?? 4;
  const limit = axis.maxWidth
    ? Math.max(1, Math.floor(axis.maxWidth / CHAR))
    : Infinity;
  const cut = (text: string) => cutText(text, limit);
  const room = Math.max(
    2,
    Math.floor((horizontal ? (axis.maxWidth ?? 120) : band - gap) / CHAR),
  );
  const wrapped = () =>
    texts.map((text) =>
      wrapLabel(text, Math.min(room, limit), axis.maxLines ?? 3),
    );
  const single = texts.map((text) => [cut(text)]);
  const longest = Math.max(0, ...single.map(([t]) => t!.length)) * CHAR;
  let lines = axis.wrap ? wrapped() : single;
  let rows = horizontal ? 1 : Math.max(1, axis.staggerRows ?? 1);
  let rotation = horizontal ? 0 : (axis.rotation ?? 0);
  let strategy: string | undefined;
  const hidden = new Set<number>();
  const fits = longest + gap <= band * rows;
  if (axis.overlap?.length && !horizontal && !fits && !rotation) {
    for (const next of axis.overlap) {
      strategy = next;
      if (next === 'wrap') {
        const tried = wrapped();
        // Wrapping only counts when no word had to be cut.
        if (tried.every((l) => !l.some((line) => line.endsWith('…')))) {
          lines = tried;
          break;
        }
      } else if (next === 'stagger') {
        if (longest + gap <= band * 2) {
          rows = 2;
          break;
        }
      } else if (next === 'rotate') {
        if (band >= LINE + gap) {
          rotation = -(options.labels?.maxRotation ?? 45);
          break;
        }
      } else {
        const every = Math.ceil((longest + gap) / Math.max(1, band));
        texts.forEach((_, i) => i % every && hidden.add(i));
        break;
      }
    }
  }
  if (options.labels?.stickyEdges) {
    hidden.delete(0);
    hidden.delete(texts.length - 1);
  }
  const tallest = Math.max(1, ...lines.map((l) => l.length));
  const height = rotation
    ? Math.min(120, longest * Math.abs(Math.sin((rotation * Math.PI) / 180))) +
      LINE +
      8
    : 10 + LINE * tallest * rows;
  return { lines, rows, rotation, hidden, strategy, height };
}

export interface AxisGroup {
  level: number;
  name: string;
  /** Names from the outermost level, joined with `/`. */
  path: string;
  from: number;
  to: number;
}

/** Runs of consecutive categories that share a parent at each level. */
export function axisGroups(
  rows: readonly WarBarChartRow[],
  levels: NonNullable<WarBarChartCategoryAxis['levels']>,
): AxisGroup[] {
  const groups: AxisGroup[] = [];
  const open: (AxisGroup | undefined)[] = [];
  rows.forEach((row, i) => {
    const path: string[] = [];
    // `levels` is listed from the level closest to the labels outwards.
    for (let level = levels.length - 1; level >= 0; level--) {
      const raw = readPath(row.datum, levels[level]!.field);
      const name =
        typeof raw === 'string' || typeof raw === 'number' ? `${raw}` : '';
      path.push(name);
      const key = path.join('/');
      const current = open[level];
      if (current && current.path === key && current.to === i) current.to += 1;
      else {
        open[level] = { level, name, path: key, from: i, to: i + 1 };
        groups.push(open[level]!);
      }
    }
  });
  return groups;
}

/** One row per collapsed group, with the values added up. */
export function collapseRows(
  rows: readonly WarBarChartRow[],
  levels: NonNullable<WarBarChartCategoryAxis['levels']>,
  collapsed: readonly string[],
): WarBarChartRow[] {
  if (!collapsed.length) return [...rows];
  const drop = new Map<number, WarBarChartRow | null>();
  for (const group of axisGroups(rows, levels)) {
    if (!collapsed.includes(group.path) || drop.has(group.from)) continue;
    const members = rows.slice(group.from, group.to);
    const values = members[0]!.values.map((_, s) => {
      const found = members
        .map((r) => r.values[s])
        .filter((v): v is number => v !== null && v !== undefined);
      return found.length ? found.reduce((a, b) => a + b, 0) : null;
    });
    drop.set(group.from, {
      category: group.name,
      datum: members[0]!.datum,
      values,
    });
    for (let i = group.from + 1; i < group.to; i++) drop.set(i, null);
  }
  return rows.flatMap((row, i) => {
    const next = drop.get(i);
    return next === null ? [] : [next ?? row];
  });
}

export interface AxisContext {
  axis: WarBarChartCategoryAxis;
  plan: AxisPlan;
  names: readonly string[];
  texts: readonly string[];
  horizontal: boolean;
  /** Labels sit above a vertical chart or right of a horizontal one. */
  end: boolean;
  plot: { x: number; y: number; width: number; height: number };
  band: number;
  bandStart: (index: number) => number;
  groups: readonly AxisGroup[];
  collapsed: readonly string[];
  /** Category under the pointer and categories with a selected bar. */
  hovered: number | undefined;
  selected: ReadonlySet<number>;
  /** Index of the label in the tab order. */
  focused: number;
  skip: (index: number) => boolean;
  movable: boolean;
  picked: string | undefined;
  emit: (type: 'click' | 'hover' | 'focus', index: number) => void;
  toggle: (path: string) => void;
  drag: (name: string, event: PointerEvent) => void;
  key: (index: number, event: KeyboardEvent) => void;
}

/** Position of the labels, tick marks, band lines and level labels. */
export function renderCategoryAxis(c: AxisContext) {
  const { axis, plan, plot, horizontal, end } = c;
  const edge = horizontal
    ? end
      ? plot.x + plot.width
      : plot.x
    : end
      ? plot.y
      : plot.y + plot.height;
  // +1 when the labels grow towards larger screen coordinates.
  const outward = horizontal === end ? 1 : -1;
  const at = (i: number) => c.bandStart(i) + c.band / 2;
  const size = axis.tickSize ?? (axis.ticks ? 4 : 0);
  // `between` draws the edges of the bands, one more mark than categories.
  const centres = c.names.map((_, i) => at(i)).sort((a, b) => a - b);
  const marks =
    axis.ticks === 'between' && centres.length
      ? [...centres, centres.at(-1)! + c.band].map((v) => v - c.band / 2)
      : centres;
  const mark = (v: number, from: number, to: number, kind: string) =>
    svg`<line class=${kind}
      x1=${horizontal ? from : v} x2=${horizontal ? to : v}
      y1=${horizontal ? v : from} y2=${horizontal ? v : to}></line>`;
  const label = (i: number) => {
    if (c.skip(i) || plan.hidden.has(i)) return nothing;
    const name = c.names[i]!;
    const full = c.texts[i]!;
    const lines = plan.lines[i]!;
    const row = i % plan.rows;
    const x = horizontal ? edge + outward * 6 : at(i);
    const y = horizontal
      ? at(i) - ((lines.length - 1) * LINE) / 2
      : end
        ? edge - 6 - (lines.length - 1 + row * lines.length) * LINE
        : edge + 16 + row * lines.length * LINE;
    const turn = plan.rotation;
    const anchor = horizontal
      ? outward > 0
        ? 'start'
        : 'end'
      : turn < 0
        ? 'end'
        : turn > 0
          ? 'start'
          : 'middle';
    const active = c.hovered === i || c.selected.has(i);
    const dim =
      axis.dimOthers &&
      (c.hovered !== undefined || c.selected.size > 0) &&
      !active;
    const state = `category-tick ${c.movable ? 'movable' : ''} ${
      c.picked === name ? 'picked' : ''
    } ${axis.highlightOnHover && active ? 'active' : ''} ${dim ? 'faded' : ''} ${
      axis.interactive ? 'interactive' : ''
    }`;
    let custom: unknown;
    if (axis.render)
      try {
        custom = axis.render({
          category: name,
          text: full,
          index: i,
          band: c.band,
          active,
        });
      } catch {
        custom = undefined;
      }
    // Text is drawn like a default label; SVG ignores bare text in a group.
    let own = lines;
    if (typeof custom === 'string') {
      own = [custom];
      custom = undefined;
    }
    const clipped = lines.join(' ') !== full;
    const button = c.movable || axis.interactive;
    const stagger =
      axis.staggerLines && row
        ? mark(at(i), edge, y - outward * LINE, 'axis stagger-line')
        : nothing;
    const content =
      custom === undefined
        ? own.map(
            (line, n) => svg`<tspan x=${x} dy=${n ? LINE : 0}>${line}</tspan>`,
          )
        : nothing;
    const tab = c.movable
      ? 0
      : axis.interactive
        ? i === c.focused
          ? 0
          : -1
        : nothing;
    const role = button ? 'button' : nothing;
    return svg`${stagger}<g
      @pointerdown=${(e: PointerEvent) => c.drag(name, e)}
      @keydown=${(e: KeyboardEvent) => c.key(i, e)}
      @click=${() => c.emit('click', i)}
      @pointerenter=${() => c.emit('hover', i)}
      @focusin=${() => c.emit('focus', i)}>${
        custom === undefined
          ? svg`<text class=${state} part="tick" data-category=${name}
              data-index=${i} tabindex=${tab} role=${role} x=${x} y=${y}
              transform=${turn ? `rotate(${turn} ${x} ${y})` : nothing}
              text-anchor=${anchor}
              aria-label=${clipped ? full : nothing}
              dominant-baseline=${horizontal ? 'middle' : 'auto'}>${
                clipped && axis.labels?.tooltip !== false
                  ? svg`<title>${full}</title>`
                  : nothing
              }${content}</text>`
          : svg`<g class=${state} part="tick" data-category=${name}
              data-index=${i} tabindex=${tab} role=${role}
              aria-label=${button ? full : nothing}
              transform="translate(${x} ${y})" text-anchor=${anchor}>${custom}</g>`
      }</g>`;
  };
  const depth = horizontal
    ? Math.min(axis.maxWidth ?? Infinity, 80)
    : plan.height;
  const levelSize = horizontal ? 70 : 20;
  const group = (g: AxisGroup) => {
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
    const chars = Math.max(
      2,
      Math.floor((horizontal ? levelSize : span) / CHAR),
    );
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
          shown === text ? nothing : svg`<title>${name}</title>`
        }${shown}</text>
      ${
        level.separator === false
          ? nothing
          : mark(
              start,
              edge,
              edge + outward * (offset + levelSize / 2),
              'axis level-separator',
            )
      }
    </g>`;
  };
  return svg`${
    axis.gridLines
      ? marks.map((v) =>
          mark(
            v,
            horizontal ? plot.x : plot.y,
            horizontal ? plot.x + plot.width : plot.y + plot.height,
            'grid-line category-grid',
          ),
        )
      : nothing
  }${
    size > 0
      ? marks.map((v) =>
          mark(v, edge, edge + outward * size, 'axis category-mark'),
        )
      : nothing
  }${
    axis.line
      ? svg`<line class="axis category-line"
          x1=${horizontal ? edge : plot.x} x2=${horizontal ? edge : plot.x + plot.width}
          y1=${horizontal ? plot.y : edge} y2=${horizontal ? plot.y + plot.height : edge}></line>`
      : nothing
  }${c.names.map((_, i) => label(i))}${c.groups.map(group)}`;
}
