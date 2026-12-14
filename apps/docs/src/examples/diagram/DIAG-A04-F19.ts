import { fanOutOffsets } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A04-F19',
  title: 'Fanning out multiple edges on one port',
  description: 'Edges sharing a port are spread perpendicular to the port side so they stay distinguishable.',
  expectedBehavior: 'The offsets are centred on the port and grow with the edge count and spacing.',
  controls: [
    { name: 'count', label: 'Edges on the port', type: 'number', default: 4, min: 0, max: 12 },
    { name: 'spacing', label: 'Spacing (px)', type: 'number', default: 8, min: 2, max: 24 },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    addTable(target, 'Edge offsets', ['Edge', 'Offset (px)'], fanOutOffsets(Number(values.count), Number(values.spacing)).map((o, i) => ['e' + (i + 1), String(o)]));
  },
});
