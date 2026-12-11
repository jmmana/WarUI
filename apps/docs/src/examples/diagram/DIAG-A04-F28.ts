import { DiagramPortIndex, diagramPortLOD } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A04-F28',
  title: 'Port index and level of detail',
  description: 'DiagramPortIndex answers nearest-port queries from a grid; diagramPortLOD simplifies ports at low zoom.',
  expectedBehavior: 'The readout shows the indexed port count, a nearest hit and the detail level for the zoom.',
  controls: [{ name: 'zoom', label: 'Zoom', type: 'number', default: 0.5, min: 0.1, max: 2 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const nodes = Array.from({ length: 2000 }, (_, i) => ({ id: `n${i}`, type: 'process', x: (i % 50) * 160, y: Math.floor(i / 50) * 100, width: 120, height: 60, ports: [{ id: 'o', x: 0, y: 0, side: 'right' as const }] }));
    const index = new DiagramPortIndex(nodes);
    const hit = index.nearest({ x: 125, y: 32 }, 12);
    const out = addReadout(target);
    out.textContent = `${index.size} ports indexed, nearest ${hit ? hit.nodeId : 'none'}, detail ${diagramPortLOD(Number(values.zoom))}`;
  },
});
