import { renderLabelTemplate } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F14',
  title: 'Data-bound label templates',
  description: 'A label template such as {{name}} ({{owner.team}}) is filled from each node data; the result is plain text and markup in data is never interpreted.',
  expectedBehavior: 'Every node shows its own values; a missing path renders the fallback instead of an error.',
  controls: [{ name: 'template', label: 'Template', type: 'text', default: '{{name}} - {{owner.team}}' }],
  setup(element, values, target) {
    const el = lab(element);
    const data = [{ name: 'Intake', owner: { team: 'Ops' } }, { name: '<b>Review</b>', owner: { team: 'Legal' } }, { name: 'Archive' }];
    el.setData(data.map((d, i) => ({ id: 'n' + i, text: renderLabelTemplate(String(values.template), d, '?'), x: 40 + i * 190, y: 60, width: 170, height: 56 })), []);
    addReadout(target).textContent = data.map((d) => renderLabelTemplate(String(values.template), d, '?')).join(' | ');
  },
});
