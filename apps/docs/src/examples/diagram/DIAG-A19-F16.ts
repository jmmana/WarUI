import { diagramInspectorFields } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F16',
  title: 'Inspector schema',
  description: 'Fields are visible by condition and carry constraints.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramInspectorFields([{ name: 'w', label: 'Width', editor: 'number' as const, min: 10, max: 500, section: 'Size' }, { name: 'c', label: 'Colour', editor: 'color' as const, visible: (v: Record<string, unknown>) => v.styled === true }], {}).map((f) => f.name), diagramInspectorFields([{ name: 'w', label: 'Width', editor: 'number' as const, min: 10, max: 500, section: 'Size' }, { name: 'c', label: 'Colour', editor: 'color' as const, visible: (v: Record<string, unknown>) => v.styled === true }], { styled: true }).map((f) => f.name)]);
  },
});
