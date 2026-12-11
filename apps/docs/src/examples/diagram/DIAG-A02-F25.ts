import { diagramShapeCatalog } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A02-F25',
  title: 'Shape catalog browser',
  description: 'diagramShapeCatalog() lists every registered shape and filters by name, category or keyword.',
  expectedBehavior: 'Type a query to filter the catalog.',
  controls: [{ name: 'query', label: 'Search', type: 'text', default: 'dia' }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const list = diagramShapeCatalog(String(values.query));
    out.textContent = `${list.length} shapes: ${list.map((s) => `${s.name} (${s.category})`).join(', ')}`;
  },
});
