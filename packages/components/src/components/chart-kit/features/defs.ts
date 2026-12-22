/* `gradient` and `patterns` of the chart base. */
import { svg } from 'lit';
import type { WarChartMark } from '../chart-types.js';
import type { ChartElementHost } from '../chart-element-host.js';

/** The gradients or patterns the marks are filled with. */
export function renderDefs(host: ChartElementHost, marks: WarChartMark[]) {
  if (host.gradient)
    return svg`<defs>${marks.map(
      (
        m,
        i,
      ) => svg`<linearGradient id="${host.uid}-${i}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="color-mix(in srgb, ${m.color} 65%, var(--war-color-surface))"></stop>
        <stop offset="1" stop-color=${m.color}></stop></linearGradient>`,
    )}</defs>`;
  const motifs = [
    'M0 8L8 0',
    'M0 0L8 8',
    'M0 4H8',
    'M4 0V8',
    'M0 4H8M4 0V8',
    'M3 3h2v2h-2Z',
  ];
  return svg`<defs>${marks.map(
    (
      m,
      i,
    ) => svg`<pattern id="${host.uid}-${i}" width="8" height="8" patternUnits="userSpaceOnUse">
      <rect width="8" height="8" fill=${m.color}></rect>
      <path d=${motifs[i % motifs.length]!} stroke="var(--war-color-surface)" stroke-width="1.5" fill="none"></path></pattern>`,
  )}</defs>`;
}
