import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F15',
  title: 'Locked-state visual indicators',
  description: 'Locked nodes can show a padlock.',
  expectedBehavior:
    'Turning the indicator on draws a padlock on the locked cards.',
  controls: [
    {
      name: 'indicators',
      label: 'Lock indicators',
      type: 'checkbox',
      default: true,
    },
  ],
  init(el) {
    el.setNodeLocked(['b', 'e'], true);
  },
  apply: (el, v) => {
    el.lockIndicators = v.indicators === true;
  },
  readout: (el) => `indicators ${el.lockIndicators ? 'on' : 'off'}`,
});
