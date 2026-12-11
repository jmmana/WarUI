import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F16',
  title: 'Shape and elevation tokens',
  description: 'Radius tokens set the roundness of controls and the diagram frame.',
  expectedBehavior: 'Move the sliders: the frame and the toolbar controls change their corner radius.',
  controls: [
    { name: 'radius', label: 'Frame radius (px)', type: 'number', default: 16, min: 0, max: 32 },
    { name: 'small', label: 'Control radius (px)', type: 'number', default: 2, min: 0, max: 16 }
  ],
  setup(element, values, target) {
    const el = element as unknown as Record<string, unknown> & HTMLElement;
    el.style.setProperty('--war-diagram-radius-medium', `${Number(values.radius)}px`);
    el.style.setProperty('--war-diagram-radius-small', `${Number(values.small)}px`);
  },
});
