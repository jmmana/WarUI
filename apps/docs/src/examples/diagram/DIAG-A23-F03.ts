import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F03',
  title: 'Spatial arrow-key navigation',
  description: 'Arrow keys move focus to the nearest node in the pressed direction, scored inside a directional cone.',
  expectedBehavior: 'When nothing lies in that direction and wrap is off, focus stays put and "No node to the right" is announced.',
  controls: [
    { name: 'arrowNavigation', label: 'Arrow navigation', type: 'select', default: 'spatial', options: [{ value: 'spatial', label: 'Spatial' }, { value: 'order', label: 'Order' }, { value: 'off', label: 'Off' }] },
    { name: 'cone', label: 'Cone angle', type: 'number', default: 90, min: 30, max: 90 },
    { name: 'wrap', label: 'Wrap', type: 'checkbox', default: false },
  ],
  setup(element, values) {
    const el = element as unknown as Record<string, unknown>;
    el.a11yEnabled = true;
    if (typeof values.arrowNavigation === 'string') el.a11yArrowNavigation = values.arrowNavigation;
    if (typeof values.cone === 'number') el.a11yDirectionalCone = values.cone;
    if (typeof values.wrap === 'boolean') el.a11yWrap = values.wrap;
  },
});
