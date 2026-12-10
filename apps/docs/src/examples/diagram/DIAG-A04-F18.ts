import { portExitVector } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A04-F18',
  title: 'Edge exit direction and port spot',
  description: 'The side of a port decides the direction an edge leaves along before it bends.',
  expectedBehavior: 'Each side maps to a unit exit vector; routing uses it so edges never run back through their own node.',
  controls: [{ name: 'side', label: 'Port side', type: 'select', default: 'right', options: selectOptions(['top', 'right', 'bottom', 'left']) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    const v = portExitVector(String(values.side) as 'top' | 'right' | 'bottom' | 'left');
    addReadout(target).textContent = values.side + ' exits along (' + v.x + ', ' + v.y + ')';
  },
});
