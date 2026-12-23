/** A standalone SVG picture of a placed mind map. */
import { getTopicColor } from './colors.js';
import {
  getBranchPath,
  type MindMapBox,
  type MindMapPlacement,
} from './layout.js';

export interface MindMapMarks {
  note?: string;
  link?: string;
  /** Topics hidden by folding. */
  folded?: number;
}

export interface MindMapSvgStyle {
  /** Turns a CSS colour, variables included, into a concrete one. */
  resolveColor: (color: string) => string;
  font: string;
  surface: string;
  text: string;
  /** Fill and text colour of the central topic. */
  accent: string;
  onAccent: string;
  getText: (id: string) => string;
  getLines: (id: string) => readonly string[] | undefined;
  getMarks: (id: string) => MindMapMarks;
  isRtl?: boolean;
}

const escape = (text: string): string =>
  text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

/** The text of one topic, centred in its box. */
function writeLabel(
  style: MindMapSvgStyle,
  id: string,
  box: { x: number; y: number; width: number; height: number },
  color: string,
  marks: MindMapMarks,
): string {
  const lines = style.getLines(id) ?? [style.getText(id)];
  const count = Number(Boolean(marks.note)) + Number(Boolean(marks.link));
  const x = box.x + (box.width - count * MARK_WIDTH) / 2;
  const first = box.y + box.height / 2 - (lines.length - 1) * 9;
  const spans = lines
    .map(
      (line, i) =>
        `<tspan x="${x}" y="${first + i * 18}">${escape(line)}</tspan>`,
    )
    .join('');
  const direction = style.isRtl ? ' direction="rtl"' : '';
  return `<text text-anchor="middle" dominant-baseline="central"${direction} fill="${escape(color)}">${spans}</text>`;
}

const MARK_WIDTH = 18;

/** The note and link marks at the end of a topic. */
function writeMarks(
  marks: MindMapMarks,
  box: MindMapBox,
  color: string,
): string {
  const list: [string, string][] = [];
  if (marks.note) list.push(['≡', marks.note]);
  if (marks.link) list.push(['↗', marks.link]);
  const y = box.y + box.height / 2;
  return list
    .map(([mark, title], i) => {
      const x = box.x + box.width - (list.length - i - 0.5) * MARK_WIDTH - 4;
      return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" fill="${escape(color)}"><title>${escape(title)}</title>${mark}</text>`;
    })
    .join('');
}

/** How many topics a folded one hides, where its fold button is. */
function writeCount(
  style: MindMapSvgStyle,
  count: number,
  box: MindMapBox,
  color: string,
): string {
  const down = box.side === 'down';
  const x = down
    ? box.x + box.width / 2
    : box.side === 'left'
      ? box.x - 12
      : box.x + box.width + 12;
  const y = down ? box.y + box.height + 12 : box.y + box.height / 2;
  return `<circle cx="${x}" cy="${y}" r="10" fill="${escape(style.surface)}" stroke="${color}" stroke-width="2"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="11" fill="${escape(style.text)}">${count}</text>`;
}

/** The whole map as SVG source. */
export function writeMindMapSvg(
  placement: MindMapPlacement,
  style: MindMapSvgStyle,
): string {
  const { boxes, width, height } = placement;
  const paths: string[] = [];
  const topics: string[] = [];
  for (const [id, box] of boxes) {
    const color = escape(
      style.resolveColor(getTopicColor(box.color, box.branch)),
    );
    const parent = box.parentId && boxes.get(box.parentId);
    if (parent)
      paths.push(
        `<path d="${getBranchPath(parent, box)}" fill="none" stroke="${color}" stroke-width="2"/>`,
      );
    const isRoot = !parent;
    const marks = style.getMarks(id);
    const ink = isRoot ? style.onAccent : style.text;
    const fill = escape(isRoot ? style.accent : style.surface);
    topics.push(
      `<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" rx="${isRoot ? box.height / 2 : 8}" fill="${fill}" stroke="${color}" stroke-width="2"/>${writeLabel(style, id, box, ink, marks)}${writeMarks(marks, box, ink)}${marks.folded ? writeCount(style, marks.folded, box, color) : ''}`,
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="font:${escape(style.font)}"><rect width="100%" height="100%" fill="${escape(style.surface)}"/>${paths.join('')}${topics.join('')}</svg>`;
}
