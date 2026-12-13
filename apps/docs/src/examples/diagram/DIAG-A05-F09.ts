import { DiagramLabelEditSession } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F09',
  title: 'Inline text editing',
  description: 'DiagramLabelEditSession tracks an in-place edit: change, then commit or cancel.',
  expectedBehavior: 'Type a new label and commit it or cancel to restore the original.',
  controls: [{ name: 'text', label: 'New label', type: 'text', default: 'Approved' }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const s = new DiagramLabelEditSession('n0', 'Step 1');
    s.change(String(values.text));
    out.textContent = `editing n0: "${s.text}"`;
    addButton(target, 'Commit', () => {
      const r = s.commit();
      out.textContent = r ? `committed "${r.text}" (changed: ${r.changed})` : 'already finished';
      if (r) el.model.updateNode('n0', { labels: [{ id: 'main', text: r.text }] as never });
    });
    addButton(target, 'Cancel', () => { out.textContent = `cancelled, label stays "${s.cancel()}"`; });
  },
});
