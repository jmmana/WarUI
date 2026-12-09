import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F09',
  title: 'Drag constraints: axis lock and grid snap',
  description: 'Drags can be limited to one axis and snapped to a grid.',
  expectedBehavior:
    'With axis x the cards only move horizontally; snap rounds to the grid.',
  controls: [
    {
      name: 'dragAxis',
      label: 'Axis',
      type: 'select',
      default: 'x',
      options: [
        { value: 'both', label: 'both' },
        { value: 'x', label: 'x' },
        { value: 'y', label: 'y' },
      ],
    },
    { name: 'snap', label: 'Snap to grid', type: 'number', default: 20 },
  ],
  apply: (el, v) => {
    el.dragAxis =
      v.dragAxis === 'x' || v.dragAxis === 'y' ? v.dragAxis : 'both';
    (el as unknown as { snapToGrid: number }).snapToGrid = Number(v.snap);
  },
  readout: (el) => `axis ${el.dragAxis}`,
});
