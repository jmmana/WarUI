import { diagramBundleConnectors, diagramBundleOffsets } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F24',
  title: 'Edge bundling of parallel routes',
  description: 'diagramBundleConnectors() groups edges that share a corridor and diagramBundleOffsets() fans them out.',
  expectedBehavior: 'Change the spacing; the three parallel edges between n0 and n1 get their offsets.',
  controls: [{ name: 'spacing', label: 'Spacing', type: 'number', default: 8, min: 2, max: 30 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const list = [
      { id: 'a', source: { nodeId: 'n0' }, target: { nodeId: 'n1' } },
      { id: 'b', source: { nodeId: 'n1' }, target: { nodeId: 'n0' } },
      { id: 'c', source: { nodeId: 'n0' }, target: { nodeId: 'n1' } },
    ];
    const bundle = diagramBundleConnectors(list)[0]!;
    out.textContent = `${bundle.key}: ${bundle.ids.join(',')} offsets ${diagramBundleOffsets(bundle.ids.length, Number(values.spacing)).join(', ')}`;
  },
});
