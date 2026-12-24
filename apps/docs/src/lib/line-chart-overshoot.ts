import type { WarLineChart } from '@warlockcode/warui';
import { note } from './line-chart-example.js';

/** How far the drawn line goes above or below its own points, in pixels. */
export function measureOvershoot(line: SVGPathElement): number {
  // Each command ends on a data point: M x y, or C x1 y1 x2 y2 x y.
  const ends = [...(line.getAttribute('d') ?? '').matchAll(/[MLC]([^MLC]+)/g)];
  const ys = ends.map((end) => Number(end[1]!.trim().split(/\s+/).at(-1)));
  const box = line.getBBox?.();
  if (!box || !ys.length) return 0;
  return Math.max(
    0,
    Math.min(...ys) - box.y,
    box.y + box.height - Math.max(...ys),
  );
}

/** A warning badge under the chart while the curve passes beyond the data. */
export function createOvershootBadge(
  chart: WarLineChart,
  target: HTMLElement,
): void {
  const say = note(target);
  const check = () => {
    const line = chart.shadowRoot?.querySelector<SVGPathElement>('path.line');
    const excess = line ? measureOvershoot(line) : 0;
    say(
      excess > 0.5
        ? `⚠ Overshoot: the curve goes ${Math.round(excess)} px beyond the data.`
        : '',
    );
  };
  const later = () =>
    requestAnimationFrame(() => void chart.updateComplete.then(check));
  chart.addEventListener('war-render-complete', later);
  chart.addEventListener('war-animation-end', later);
  later();
}
