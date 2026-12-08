import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F21',
  title: 'Touch gestures with inertia',
  description: 'Use one-finger pan or two-finger pinch on a touch device or pointer emulator.',
  expectedBehavior: 'Pinch keeps its midpoint anchored; optional inertia decelerates after a one-finger fling.',
  controls: [
    { name: 'touchOneFingerAction', label: 'One-finger action', type: 'select', default: 'pan', options: [
      { value: 'pan', label: 'Pan' }, { value: 'select', label: 'Select' }, { value: 'none', label: 'None' },
    ] },
    { name: 'touchInertia', label: 'Enable inertia', type: 'checkbox', default: false },
    { name: 'touchInertiaFriction', label: 'Inertia friction', type: 'number', default: 0.12, min: 0.02, max: 0.5 },
  ],
});
