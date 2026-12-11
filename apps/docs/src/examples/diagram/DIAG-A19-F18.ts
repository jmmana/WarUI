import { diagramInspectorSections } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F18',
  title: 'Inspector sections',
  description: 'diagramInspectorSections() groups fields into collapsible sections.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramInspectorSections([{ name: 'w', label: 'Width', editor: 'number' as const, min: 10, max: 500, section: 'Size' }, { name: 'c', label: 'Colour', editor: 'color' as const, visible: (v: Record<string, unknown>) => v.styled === true }]));
  },
});
