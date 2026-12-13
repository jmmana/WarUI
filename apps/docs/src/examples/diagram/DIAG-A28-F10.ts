import { diagramCheckXml } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F10',
  title: 'XML hardening',
  description: 'diagramCheckXml() refuses DTDs and entities.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['<!DOCTYPE x><x/>', '<x>&evil;</x>', '<x>&amp;</x>'].map((x) => diagramCheckXml(x)?.code ?? 'ok'));
  },
});
