import { diagramRenderTemplate } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A02-F13',
  title: 'HTML template nodes',
  description: 'diagramRenderTemplate() fills node data into markup and sanitizes it (no script, handlers, styles or unsafe URLs).',
  expectedBehavior: 'Edit the name and the rendered markup escapes it; the script tag is removed.',
  controls: [{ name: 'name', label: 'Deal name', type: 'text', default: 'Acme <b>renewal</b>' }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const html = diagramRenderTemplate('<div class="deal"><b>{{name}}</b><script>x()</script></div>', { name: String(values.name) });
    out.textContent = html;
  },
});
