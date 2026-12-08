import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F03',
  title: 'Pointer panning',
  description: 'Drag the empty drawing surface to navigate the live graph.',
  expectedBehavior: 'The viewport follows the pointer and leaves node geometry in model coordinates.',
  controls: [
    { name: 'panTrigger', label: 'Pan trigger', type: 'select', default: 'empty-drag', options: [
      { value: 'empty-drag', label: 'Empty drag' },
      { value: 'space-drag', label: 'Space + drag' },
      { value: 'middle-drag', label: 'Middle button' },
      { value: 'right-drag', label: 'Right button' },
    ] },
    { name: 'panEnabled', label: 'Enable panning', type: 'checkbox', default: true },
  ],
});
