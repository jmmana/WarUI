import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

const nodes = [
  { id: 'start', text: 'Start' },
  { id: 'validate', text: 'Validate' },
  { id: 'approve', text: 'Approve' },
  { id: 'reject', text: 'Reject' },
  { id: 'archive', text: 'Archive' },
  { id: 'end', text: 'End' },
];
const edges = [
  { id: 'e1', from: 'start', to: 'validate' },
  { id: 'e2', from: 'validate', to: 'approve' },
  { id: 'e3', from: 'validate', to: 'reject' },
  { id: 'e4', from: 'approve', to: 'archive' },
  { id: 'e5', from: 'reject', to: 'archive' },
  { id: 'e6', from: 'archive', to: 'end' },
];

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F01',
  title: 'Declarative node and edge arrays',
  description:
    'Draws a diagram from two plain arrays with setData(nodes, edges); positions are laid out automatically.',
  expectedBehavior:
    'Edit the JSON and press Apply: the diagram shows one node per node record and one connector per edge whose ends exist. war-data-bound reports the counts.',
  controls: [
    { name: 'showIds', label: 'Show node ids as labels', type: 'checkbox', default: false },
  ],
  setup(element, values, target) {
    const doc = target.ownerDocument;
    const make = (label: string, value: unknown) => {
      const area = doc.createElement('textarea');
      area.setAttribute('aria-label', label);
      area.rows = 6;
      area.style.cssText = 'width:100%;font:12px monospace';
      area.value = JSON.stringify(value, null, 1);
      return area;
    };
    const nodeArea = make('Nodes JSON', nodes);
    const edgeArea = make('Edges JSON', edges);
    const apply = doc.createElement('button');
    apply.type = 'button';
    apply.textContent = 'Apply';
    const log = doc.createElement('output');
    log.setAttribute('aria-live', 'polite');
    element.addEventListener('war-data-bound', (event) => {
      const d = (event as CustomEvent<{ nodeCount: number; edgeCount: number }>).detail;
      log.textContent = `onDataBound: ${d.nodeCount} nodes, ${d.edgeCount} edges`;
    });
    const run = () => {
      try {
        const n = JSON.parse(nodeArea.value) as Record<string, unknown>[];
        const e = JSON.parse(edgeArea.value) as Record<string, unknown>[];
        const shown = values.showIds ? n.map((x) => ({ ...x, text: x.id })) : n;
        element.setData(shown, e);
        element.fitToContent();
      } catch {
        log.textContent = 'Invalid JSON';
      }
    };
    apply.addEventListener('click', run);
    target.append(nodeArea, edgeArea, apply, log);
    run();
  },
});
