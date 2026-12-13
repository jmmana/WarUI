import { diagramRenderWith } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F11',
  title: 'Menu templates',
  description: 'A template replaces a row while the focus logic stays built in.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramRenderWith({ id: 'a', label: 'Copy' }, { selected: 2 }, (i, c) => `${i.label} (${c.selected})`, (i) => i.label));
  },
});
