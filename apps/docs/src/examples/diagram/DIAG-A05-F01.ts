import { diagramNodeLabelPosition } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F01',
  title: 'Node label',
  description: 'diagramNodeLabelPosition() aligns a single label inside a node.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['start', 'center', 'end'] as const).map((align) => diagramNodeLabelPosition({ x: 0, y: 0, width: 120, height: 40 }, 'Ada', { align })));
  },
});
