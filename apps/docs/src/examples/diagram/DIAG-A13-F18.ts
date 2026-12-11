import { diagramTextToNodes } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A13-F18',
  title: 'Paste plain text',
  description: 'diagramTextToNodes() makes nodes per line, paragraph or whole text.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['whole', 'line', 'paragraph'] as const).map((m) => diagramTextToNodes('one\ntwo\n\nthree', m).length));
  },
});
