import { diagramParseRichText, diagramToggleMark } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F13',
  title: 'Rich-text inline editor toolbar',
  description: 'diagramToggleMark() applies a format toggle to a selection range.',
  expectedBehavior: 'Pick a format and press the button to toggle it over characters 2 to 5.',
  controls: [{ name: 'mark', label: 'Format', type: 'select', default: 'bold', options: ['bold','italic','underline','strike','code'].map((v) => ({ value: v, label: v })) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    let runs = diagramParseRichText('Hello world');
    out.textContent = JSON.stringify(runs);
    addButton(target, 'Toggle on 2-5', () => {
      runs = diagramToggleMark(runs, values.mark as 'bold', 2, 5);
      out.textContent = runs.map((r) => `${r.text}[${r.marks.join(',')}]`).join(' ');
    });
  },
});
