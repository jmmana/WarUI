import { DiagramTypeRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F21',
  title: 'Type inheritance',
  description: 'extend() derives a type from a built-in.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = new DiagramTypeRegistry(); const t = r.extend('flowchart', { id: 'ops', label: 'Ops flow', shapes: [{ id: 'alarm', label: 'Alarm', category: 'Ops' }] })!; return { extends: t.extends, shapes: t.shapes.length }; })());
  },
});
