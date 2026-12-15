/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import { svg } from 'lit';

type Host = Record<string, any>;

/** The history strip under the chart; drag or click it to move the window. */
export function render(
  host: Host,
  x0: number,
  width: number,
  navH: number,
  box: { height: number },
) {
  const s: { c: number }[] = host.series;
  const lo2 = Math.min(...s.map((c) => c.c));
  const hi2 = Math.max(...s.map((c) => c.c));
  const top = box.height - navH + 4;
  const nx = (i: number) => x0 + (i / Math.max(1, s.length - 1)) * width;
  const ny = (p: number) =>
    top + (1 - (p - lo2) / (hi2 - lo2 || 1)) * (navH - 8);
  const from = host.start;
  const to = host.start + host.window.length * host.lod;
  const set = (e: MouseEvent) => {
    const x = host.local2(e).x;
    const index = ((x - x0) / width) * (s.length - 1);
    host.offset = Math.max(
      0,
      Math.min(
        s.length - host.visibleCount,
        Math.round(s.length - index - host.visibleCount / 2),
      ),
    );
    host.emit('range-change', {
      count: host.visibleCount,
      offset: host.offset,
    });
  };
  return svg`<g part="navigator" role="slider" tabindex="0" aria-label="History window" aria-valuemin="0" aria-valuemax=${s.length} aria-valuenow=${to}
        @click=${set} @pointermove=${(e: PointerEvent) => e.buttons && set(e)}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'ArrowLeft') host.panBy(5);
          else if (e.key === 'ArrowRight') host.panBy(-5);
          else return;
          e.preventDefault();
          e.stopPropagation();
        }}>
      <rect x=${x0} y=${top - 4} width=${width} height=${navH - 2} style="fill:transparent"></rect>
      <path d="M${s.map((c, i: number) => `${nx(i)} ${ny(c.c)}`).join('L')}" style="fill:none;stroke:var(--war-color-secondary)"></path>
      <rect x=${nx(from)} y=${top - 2} width=${Math.max(4, nx(to) - nx(from))} height=${navH - 6} style="fill:var(--war-color-primary);opacity:0.2;stroke:var(--war-color-primary)"></rect></g>`;
}
