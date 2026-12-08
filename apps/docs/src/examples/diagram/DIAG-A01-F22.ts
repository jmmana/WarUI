import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F22',
  title: 'Animated transitions and reduced motion',
  description: 'Set whether fit transitions animate and respect the operating system reduced-motion setting.',
  expectedBehavior: 'System mode follows reduced motion; never mode changes view without animation.',
  controls: [{ name: 'motionPolicy', label: 'Motion policy', type: 'select', default: 'system', options: [
    { value: 'system', label: 'Follow system' }, { value: 'always', label: 'Animate' }, { value: 'never', label: 'No motion' },
  ] }],
});
