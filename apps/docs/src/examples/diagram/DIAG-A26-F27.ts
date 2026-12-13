import { diagramSecureChannel } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F27',
  title: 'End-to-end encryption hooks',
  description: 'diagramSecureChannel() seals and opens payloads with host hooks.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const ch = diagramSecureChannel((s) => s.split('').reverse().join(''), (s) => s.split('').reverse().join('')); const sealed = ch.seal({ op: 'add', target: 'n' }); return { sealed, opened: ch.open(sealed) }; })());
  },
});
