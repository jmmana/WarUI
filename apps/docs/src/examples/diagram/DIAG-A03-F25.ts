import { diagramSerializeRoutes, diagramRestoreRoutes } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F25',
  title: 'Route serialization and restore',
  description: 'diagramSerializeRoutes() and diagramRestoreRoutes() round trip full edge state in versioned JSON.',
  expectedBehavior: 'The readout confirms the restored edges equal the originals, waypoints included.',
  controls: [{ name: 'type', label: 'Edge type', type: 'select', default: 'orthogonal', options: ['orthogonal', 'bezier', 'polyline'].map((v) => ({ value: v, label: v })) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const edges = el.model.connectors.map((c) => ({ ...c, type: String(values.type), points: [{ x: 5, y: 7 }] }));
    const back = diagramRestoreRoutes(diagramSerializeRoutes(edges));
    out.textContent = `${back.length} edges restored; equal: ${JSON.stringify(back) === JSON.stringify(edges)}`;
  },
});
