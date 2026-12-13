import { diagramResolveForExport } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F24',
  title: 'Themed export',
  description: 'diagramResolveForExport() inlines token values, with a print theme.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramResolveForExport({ 'node.fill': 'surface-dark' }, { print: { 'node.fill': 'surface-paper' } }, 'dark', 'print'));
  },
});
