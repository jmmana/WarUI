import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F02',
  title: 'Light and dark theme switching',
  description: 'Switch the built-in theme at runtime. Only token values change: positions, zoom and selection stay.',
  expectedBehavior: 'Dark recolours the canvas, nodes, connectors, labels, grid and selection outline. With the transition on, colours cross-fade over the motion token.',
  controls: [
    { name: 'theme', label: 'Theme', type: 'select', default: 'light', options: [{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'auto', label: 'Auto' }] },
    { name: 'transition', label: 'Animate transition', type: 'checkbox', default: false },
  ],
  setup(element, values) {
    const el = element as unknown as Record<string, unknown>;
    el.theme = values.theme ?? 'light';
    el.themeTransition = values.transition === true;
    el.selectedIds = ['review'];
  },
});
