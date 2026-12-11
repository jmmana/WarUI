import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F07',
  title: 'Style classes on nodes and links',
  description: 'Named style classes are defined once and applied to nodes by name.',
  expectedBehavior: 'Nodes carrying the class take its fill and outline; change the class colour to restyle them all.',
  controls: [
    { name: 'fill', label: 'Class fill', type: 'text', default: '#d6f5d6' },
    { name: 'stroke', label: 'Outline', type: 'select', default: 'solid', options: [{ value: 'solid', label: 'solid' }, { value: 'dashed', label: 'dashed' }] }
  ],
  setup(element, values, target) {
    const el = element as unknown as Record<string, unknown> & HTMLElement;
    (element as unknown as { defineStyleClass(n: string, s: object): void }).defineStyleClass('success', { fill: String(values.fill), strokeDasharray: values.stroke === 'dashed' ? [6, 3] : undefined });
    element.model.updateNode('finish', { classes: ['success'] });
  },
});
