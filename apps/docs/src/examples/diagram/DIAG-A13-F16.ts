import { diagramClipboardParse } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A13-F16',
  title: 'Read from the system clipboard',
  description: 'diagramClipboardParse() validates the envelope.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['nope', '{"format":"x"}', '{"format":"warui-diagram","version":1,"nodes":[],"edges":[]}'].map((s) => diagramClipboardParse(s)));
  },
});
