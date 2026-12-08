import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F02',
  title: 'Infinite canvas mode',
  description: 'Pans around graph nodes at positive and negative model coordinates.',
  expectedBehavior: 'Switch between an unbounded model plane and a page boundary while preserving graph positions.',
  controls: [{ name: 'canvasMode', label: 'Canvas mode', type: 'select', default: 'infinite', options: [{ value: 'infinite', label: 'Infinite' }, { value: 'bounded', label: 'Bounded' }] }],
});
