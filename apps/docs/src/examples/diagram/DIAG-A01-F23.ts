import { createDiagramFeatureExample, diagramCoordinateRoundTrip } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F23',
  title: 'Coordinate conversion utilities',
  description: 'Pan or zoom, then inspect a round-trip conversion between model and screen coordinates.',
  expectedBehavior: 'The displayed coordinate remains stable after model-to-screen and screen-to-model conversion.',
  setup(element, _values, target) {
    const readout = target.ownerDocument.createElement('output');
    readout.setAttribute('aria-live', 'polite');
    const update = () => {
      const point = diagramCoordinateRoundTrip(element, { x: 240, y: 160 });
      readout.textContent = `Round trip: ${Math.round(point.x)}, ${Math.round(point.y)}`;
    };
    element.addEventListener('war-viewport-change', update);
    update();
    target.append(readout);
  },
});
