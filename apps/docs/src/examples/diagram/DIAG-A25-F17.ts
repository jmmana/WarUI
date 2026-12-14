import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F17',
  title: 'Typography tokens',
  description: 'The font-family token sets the typeface of every text in the diagram.',
  expectedBehavior: 'Pick a family: node and connector labels use it.',
  controls: [
    { name: 'font', label: 'Font family', type: 'select', default: 'serif', options: [{ value: 'sans-serif', label: 'sans-serif' }, { value: 'serif', label: 'serif' }, { value: 'monospace', label: 'monospace' }] }
  ],
  setup(element, values, target) {
    const el = element as unknown as Record<string, unknown> & HTMLElement;
    el.style.setProperty('--war-diagram-font-family', String(values.font));
  },
});
