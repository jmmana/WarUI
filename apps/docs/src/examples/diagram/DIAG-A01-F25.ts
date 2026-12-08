import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F25',
  title: 'Viewport-based render culling',
  description: 'Pan and zoom the live graph while inspecting the visible model rectangle.',
  expectedBehavior: 'Offscreen nodes leave the SVG render set but remain available in the accessible node list.',
  controls: [
    { name: 'virtualizationEnabled', label: 'Cull offscreen nodes', type: 'checkbox', default: true },
    { name: 'virtualizationBuffer', label: 'Render buffer', type: 'number', default: 160, min: 0, max: 800 },
  ],
});
