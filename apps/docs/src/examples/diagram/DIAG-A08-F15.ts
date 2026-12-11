import { diagramToolHint } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F15',
  title: 'Tool cursors and hints',
  description: 'diagramToolHint() gives a cursor and a localizable hint.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramToolHint('connector', {}, 1), diagramToolHint('pan', { pan: 'Arrastra para mover' })]);
  },
});
