import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F16',
  title: 'Viewport preservation across resizes',
  description: 'Resize the outer frame and inspect the graph centre in model coordinates.',
  expectedBehavior: 'The diagram observer preserves the model coordinate at the viewport centre when the frame changes size.',
  setup(element, _values, target) {
    const frame = target.ownerDocument.createElement('div');
    frame.style.cssText = 'resize:both;overflow:auto;inline-size:100%;max-inline-size:100%;min-block-size:18rem';
    target.append(frame);
    frame.append(element);
  },
});
