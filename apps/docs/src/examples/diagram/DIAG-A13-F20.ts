import { diagramClipboardParse } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A13-F20',
  title: 'Versioned envelope',
  description: 'Envelopes from a newer major version are refused.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([1, 2].map((version) => diagramClipboardParse(JSON.stringify({ format: 'warui-diagram', version, nodes: [], edges: [] }))));
  },
});
