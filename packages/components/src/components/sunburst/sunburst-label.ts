/** Text pieces shared by the default and the optional labels of the sunburst. */
import { svg, type SVGTemplateResult } from 'lit';
import { cssomText } from '../../base/cssom-style.js';

const HALO =
  'paint-order:stroke;stroke:var(--war-color-surface);stroke-width:3px';

/** `text` cut to `room` characters; empty when there is no room for it. */
export function getCutLabel(text: string, room: number): string {
  if (text.length <= room) return text;
  return room > 2 ? `${text.slice(0, room - 1)}…` : '';
}

/** A centred label of one arc or bar, optionally turned. */
export function renderArcText(
  label: string,
  x: number,
  y: number,
  transform = '',
  baseline = 'middle',
): SVGTemplateResult {
  return svg`<text part="node-label" aria-hidden="true" x=${x} y=${y} text-anchor="middle" dominant-baseline=${baseline}
      transform=${transform} style=${cssomText(HALO)}>${label}</text>`;
}

/** Turn, in degrees, that keeps a label at `angle` readable. */
export function getReadableTurn(angle: number, isRadial: boolean): number {
  const turn = (((isRadial ? angle - 90 : angle) % 360) + 360) % 360;
  return turn > 90 && turn < 270 ? turn - 180 : turn;
}
