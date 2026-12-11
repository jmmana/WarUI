import { diagramExportModel, diagramImportModel } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F24',
  title: 'Export and import model',
  description: 'diagramExportModel() uses the mapped field names; import restores them.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const json = diagramExportModel([{ id: 'a', text: 'T' }], { text: 'label' }, { zoom: 2, x: 0, y: 0 }); return { json, back: diagramImportModel(json, { text: 'label' }) }; })());
  },
});
