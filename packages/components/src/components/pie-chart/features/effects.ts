import type { WarPieChart } from '../war-pie-chart.js';

export function apply(host: WarPieChart, node: SVGSVGElement): void {
  node.style.transform = host.tilt
    ? `perspective(600px) rotateX(${host.tilt}deg)`
    : '';
  node.style.filter = host.sliceShadow
    ? 'drop-shadow(var(--war-chart-shadow, 0 4px 6px color-mix(in srgb, var(--war-color-on-surface) 35%, transparent)))'
    : '';
}
