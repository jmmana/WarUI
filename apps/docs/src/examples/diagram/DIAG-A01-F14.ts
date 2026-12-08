import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F14',
  title: 'Programmatic viewport control',
  description: 'The live diagram is controlled through its typed viewport methods.',
  expectedBehavior: 'The readout follows programmatic pan and zoom calls while node positions remain unchanged.',
  setup(element, _values, target) {
    const doc = target.ownerDocument;
    const status = doc.createElement('output');
    status.setAttribute('aria-live', 'polite');
    const pan = doc.createElement('button');
    pan.type = 'button';
    pan.textContent = 'Pan view';
    pan.addEventListener('click', () => element.panBy(-60, 0));
    const zoom = doc.createElement('button');
    zoom.type = 'button';
    zoom.textContent = 'Zoom view';
    zoom.addEventListener('click', () => element.zoomAt(element.viewport.zoom * 1.25));
    element.addEventListener('war-viewport-change', () => {
      status.textContent = `Scale ${Math.round(element.viewport.zoom * 100)}%`;
    });
    target.append(pan, zoom, status);
  },
});
