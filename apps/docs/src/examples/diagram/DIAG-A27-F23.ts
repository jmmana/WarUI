import { diagramAttributeToOption, diagramPassingMode } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F23',
  title: 'Attributes versus properties',
  description: 'diagramPassingMode() and diagramAttributeToOption() guide custom element use.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ modes: ['text', 3, true, { a: 1 }, [1]].map((v) => diagramPassingMode(v)), attrs: [['snap-to-grid', ''], ['zoom', '2.5'], ['label', 'Hi']].map(([n, v]) => diagramAttributeToOption(n!, v!)) });
  },
});
