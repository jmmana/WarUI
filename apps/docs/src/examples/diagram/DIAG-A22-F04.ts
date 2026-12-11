import { diagramNodeHoverStyle } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F04',
  title: 'Node hover and focus',
  description: 'diagramNodeHoverStyle() responds to hover or focus.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['outline', 'elevate', 'scale'] as const).map((mode) => diagramNodeHoverStyle({ hovered: true, focused: false }, { mode })));
  },
});
