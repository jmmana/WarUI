import { diagramHierarchyFlatten, diagramHierarchyNest } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F25',
  title: 'Hierarchy JSON',
  description: 'diagramHierarchyNest() and diagramHierarchyFlatten() convert flat and nested formats.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramHierarchyNest([{ id: 'g' }, { id: 'h', parentId: 'g', collapsed: true }]));
  },
});
