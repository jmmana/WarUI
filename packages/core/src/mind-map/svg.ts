/** A standalone SVG picture of a placed mind map. */
import { getBranchColor } from './colors.js';
import { getBranchPath, type MindMapPlacement } from './layout.js';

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
): string {
  const lines = style.getLines(id) ?? [style.getText(id)];
  const x = box.x + box.width / 2;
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
      style.resolveColor(box.color ?? getBranchColor(box.branch)),
    );
    const parent = box.parentId && boxes.get(box.parentId);
    if (parent)
      paths.push(
        `<path d="${getBranchPath(parent, box)}" fill="none" stroke="${color}" stroke-width="2"/>`,
      );
    const isRoot = !parent;
    const fill = escape(isRoot ? style.accent : style.surface);
    topics.push(
      `<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" rx="${isRoot ? box.height / 2 : 8}" fill="${fill}" stroke="${color}" stroke-width="2"/>${writeLabel(style, id, box, isRoot ? style.onAccent : style.text)}`,
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="font:${escape(style.font)}"><rect width="100%" height="100%" fill="${escape(style.surface)}"/>${paths.join('')}${topics.join('')}</svg>`;
}
