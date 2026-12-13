import { diagramImportGraphml } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F24',
  title: 'GraphML adapter',
  description: 'diagramImportGraphml() maps nested graphs and data keys.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramImportGraphml('<graphml><key id="d0" for="node" attr.name="label"/><graph id="G"><node id="n1"><data key="d0">One</data><graph id="in"><node id="n2"/></graph></node><edge source="n1" target="n2"/></graph></graphml>'));
  },
});
