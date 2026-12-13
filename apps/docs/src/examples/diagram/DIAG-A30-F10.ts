import { diagramScaffold } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F10',
  title: 'Scaffolding',
  description: 'diagramScaffold() gives the command and the generated file tree.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['vanilla', 'react', 'angular', 'vue'] as const).map((f) => diagramScaffold(f, 'flowchart')));
  },
});
