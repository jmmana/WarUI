import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F04',
  title: 'Idiomatic React component',
  description: 'In React, <WarDiagram nodes edges layout readOnly onNodeSelect onChange ref /> maps props to the element and callbacks to its events.',
  expectedBehavior: 'Props are diffed and only changed ones are copied; new callback identities do not re-subscribe; ref.current.fitView() fits the diagram.',
  controls: [
    { name: 'readonly', label: 'readOnly prop', type: 'checkbox', default: false },
  ],
  setup(element, values) {
    element.toggleAttribute('readonly', values.readonly === true);
  },
});
