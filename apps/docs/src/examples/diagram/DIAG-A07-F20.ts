import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F20',
  title: 'Hover, focus and selection visual states',
  description: 'Nodes take hover, focus and selected states from the theme.',
  expectedBehavior:
    'Hover, Tab to and select a card: each state looks different.',
  controls: [],
  readout: (el) => `selected ${el.getSelection().join(' ') || 'none'}`,
});
