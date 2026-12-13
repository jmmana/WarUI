import { diagramValidateConnection } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F13',
  title: 'Connection validation rules',
  description: 'diagramValidateConnection() applies port pairs, max connections, duplicates, cycles and a custom validator.',
  expectedBehavior: 'Toggle the rules; closing the chain back to n0 is refused when cycles are off.',
  controls: [{ name: 'allowCycles', label: 'Allow cycles', type: 'checkbox', default: false }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const v = diagramValidateConnection(el.model.connectors, { nodeId: 'n5' }, { nodeId: 'n0' }, { allowCycles: Boolean(values.allowCycles) });
    out.textContent = v.ok ? 'n5 -> n0 allowed' : `n5 -> n0 refused (${v.reason})`;
  },
});
