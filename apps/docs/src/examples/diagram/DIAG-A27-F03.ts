import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F03',
  title: 'Web component <war-diagram>',
  description: 'The element takes simple settings as attributes and data as properties, and emits bubbling, composed CustomEvents.',
  expectedBehavior: 'Attribute changes apply immediately; selecting a node dispatches war-node-select; fitView() fits the diagram.',
  controls: [
    { name: 'layout', label: 'layout attribute', type: 'select', default: 'manual', options: [{ value: 'manual', label: 'manual' }, { value: 'hierarchical', label: 'hierarchical' }] },
    { name: 'readonly', label: 'readonly attribute', type: 'checkbox', default: false },
  ],
  setup(element, values) {
    element.setAttribute('layout', String(values.layout ?? 'manual'));
    element.toggleAttribute('readonly', values.readonly === true);
    element.setAttribute('aria-label', 'Org chart');
    element.addEventListener('war-node-select', (event) => {
      element.dataset.lastSelected = (event as CustomEvent<{ id: string }>).detail.id;
    });
  },
});
