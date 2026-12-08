import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F20',
  title: 'Auto-pan at edges while dragging',
  description: 'Drag a node near a surface edge to pan the view and keep moving it.',
  expectedBehavior: 'Edge proximity moves the viewport and the node continues to follow the pointer.',
  controls: [
    { name: 'autoPanEnabled', label: 'Enable edge auto-pan', type: 'checkbox', default: true },
    { name: 'autoPanEdgeSize', label: 'Edge zone', type: 'number', default: 32, min: 8, max: 100 },
    { name: 'autoPanMaxSpeed', label: 'Maximum speed', type: 'number', default: 12, min: 1, max: 40 },
  ],
  setup(element) { element.autoPanEnabled = true; },
});
