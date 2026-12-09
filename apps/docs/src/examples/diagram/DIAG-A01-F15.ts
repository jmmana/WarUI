import { createDiagramFeatureExample, addDiagramEventReadout } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F15',
  title: 'Viewport change events',
  description: 'Observe viewport changes emitted by the interactive graph.',
  expectedBehavior: 'Pan or zoom the diagram and the accessible readout reports the latest viewport.',
  setup(element, _values, target) { addDiagramEventReadout(target, element); },
});
