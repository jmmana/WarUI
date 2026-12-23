import { svg, type TemplateResult } from 'lit';
import type { DiagramPort } from '@warlockcode/warui-core/diagram/model';

const SHAPE_SIZE = 8;

/** Draws the glyph of a port, centred on (0, 0). */
export function portShape(port: DiagramPort): TemplateResult {
  const r = (port.size ?? SHAPE_SIZE) / 2;
  if (port.shape === 'square') return svg`<rect x=${-r} y=${-r} width=${r * 2} height=${r * 2}></rect>`;
  if (port.shape === 'diamond') return svg`<polygon points=${`0,${-r} ${r},0 0,${r} ${-r},0`}></polygon>`;
  if (port.shape === 'triangle') return svg`<polygon points=${`0,${-r} ${r},${r} ${-r},${r}`}></polygon>`;
  return svg`<circle r=${r}></circle>`;
}
