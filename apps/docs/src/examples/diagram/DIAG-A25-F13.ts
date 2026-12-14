import { scaleStops } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F13',
  title: 'Data-driven color scales with legend',
  description: 'A numeric field maps to a colour mixed between two theme tokens, so the scale follows light, dark and custom themes.',
  expectedBehavior: 'The legend lists each value with the colour expression built only from token references.',
  controls: [{ name: 'to', label: 'High colour token', type: 'select', default: '--war-color-danger', options: selectOptions(['--war-color-danger', '--war-color-primary', '--war-color-success']) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    const stops = scaleStops([0, 25, 50, 75, 100], '--war-color-surface', String(values.to));
    addTable(target, 'Legend', ['Value', 'Colour'], stops.map((s) => [String(s.value), s.color]));
  },
});
