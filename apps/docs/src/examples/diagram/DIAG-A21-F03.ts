import { diagramSwitchRenderer } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F03',
  title: 'Switch renderer in place',
  description: 'diagramSwitchRenderer() keeps selection and viewport.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSwitchRenderer({ renderer: 'svg' as const, selection: ['a', 'b'], viewport: { zoom: 2 } }, 'canvas'));
  },
});
