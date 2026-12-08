import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F19',
  title: 'Minimap navigator',
  description: 'Navigate the graph through a synchronized, clickable minimap.',
  expectedBehavior: 'Click or drag the minimap to centre the main viewport on the chosen graph region.',
  controls: [{ name: 'showMinimap', label: 'Show minimap', type: 'checkbox', default: true }],
  setup(element) { element.showMinimap = true; },
});
