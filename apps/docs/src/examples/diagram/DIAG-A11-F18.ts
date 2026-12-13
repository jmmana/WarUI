import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F18',
  title: 'Link layering relative to nodes',
  description: 'Connectors draw below or above the nodes.',
  expectedBehavior: 'Above draws the connector lines over the cards.',
  controls: [
    {
      name: 'connectorLayer',
      label: 'Connector layer',
      type: 'select',
      default: 'above',
      options: [
        { value: 'below', label: 'below' },
        { value: 'above', label: 'above' },
      ],
    },
  ],
  apply: (el, v) => {
    el.connectorLayer = v.connectorLayer === 'above' ? 'above' : 'below';
  },
  readout: (el) => `connectors ${el.connectorLayer} nodes`,
});
