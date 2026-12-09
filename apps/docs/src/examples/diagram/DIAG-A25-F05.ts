import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F05',
  title: 'Overriding design tokens with CSS',
  description: 'Any --war-diagram-* token can be overridden from outside the component.',
  expectedBehavior: 'Change a colour: nodes, selection and connectors take the new value without touching the component.',
  controls: [
    { name: 'nodeFill', label: 'Node fill', type: 'text', default: '#ffe9b3' },
    { name: 'stroke', label: 'Node outline', type: 'text', default: '#a05a00' }
  ],
  setup(element, values, target) {
    const el = element as unknown as Record<string, unknown> & HTMLElement;
    el.style.setProperty('--war-diagram-node-fill', String(values.nodeFill));
    el.style.setProperty('--war-diagram-node-stroke', String(values.stroke));
  },
});
