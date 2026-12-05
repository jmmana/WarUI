import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, demo } from '../../lib/tooltip-example.js';

const points = [
  { x: 0.15, y: 0.72, label: 'January' },
  { x: 0.45, y: 0.4, label: 'February' },
  { x: 0.8, y: 0.26, label: 'March' },
];

export default integrationExample(
  {
    featureId: 'TOOL-A05-F04',
    title: 'Chart and map points',
    description: 'Snap one tooltip to the nearest chart point.',
    expectedBehavior:
      'Move the pointer between the plotted points or tab through their buttons. The tooltip snaps to the corresponding point and shows its template.',
    controls: [check('values', 'Include values', true)],
    render(target, { values }) {
      const { doc, button, tip } = demo(target);
      const chart = doc.createElement('div');
      chart.setAttribute('role', 'group');
      chart.setAttribute('aria-label', 'Quarterly orders chart');
      chart.style.cssText =
        'position:relative;width:min(100%,28rem);height:12rem;border:1px solid currentColor;background:var(--war-color-surface)';
      points.forEach(({ x, y, label }, index) => {
        const marker = button(label);
        marker.style.cssText = `position:absolute;inset-inline-start:${x * 100}%;top:${y * 100}%;transform:translate(-50%,-50%);`;
        marker.dataset.warTooltipIndex = String(index);
        chart.append(marker);
      });
      tip(chart, {
        pattern: 'chart',
        chartPoints: points,
        chartTemplate: (point) =>
          values === true
            ? `${point.label}: ${Math.round((1 - point.y) * 100)} orders`
            : point.label,
        openDelay: 0,
      });
    },
  },
  '<div style="position:relative;width:16rem;height:8rem"><button type="button" data-war-tooltip-index="0">January</button></div>',
  [['pattern', 'chart']],
  "tip.chartPoints = [{x: 0.15, y: 0.72, label: 'January'}];\ntip.chartTemplate = (point) => point.label + ': 28 orders';",
);
