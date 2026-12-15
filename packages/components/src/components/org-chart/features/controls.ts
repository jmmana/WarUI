/* eslint-disable @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return */
import { svg } from 'lit';
import type { ChartBox } from '../../chart-kit/chart-element.js';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;
export function render(host: Host, box: ChartBox) {
  const buttons: [string, string, () => void][] = [
    ['+', 'Zoom in', () => host.zoomIn()],
    ['−', 'Zoom out', () => host.zoomOut()],
    ['⤢', 'Fit to the box', () => host.fit()],
  ];
  return svg`<g part="controls">${buttons.map(
    ([glyph, label, run], i) =>
      svg`<g role="button" tabindex="0" aria-label=${label} transform="translate(${box.width - 20} ${14 + i * 24})" style="cursor:pointer"
        @click=${(e: Event) => {
          e.stopPropagation();
          run();
        }}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.stopPropagation();
            e.preventDefault();
            run();
          }
        }}>
        <rect x="-10" y="-10" width="20" height="20" rx="4" style="fill:var(--war-color-surface);stroke:var(--war-color-border)"></rect>
        <text text-anchor="middle" dominant-baseline="central" style="font-size:12px;fill:var(--war-color-on-surface)">${glyph}</text></g>`,
  )}</g>`;
}
