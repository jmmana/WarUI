import { DiagramTextHistory } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F26',
  title: 'Undo and redo for text and annotations',
  description: 'DiagramTextHistory groups typing in one target into one undo step.',
  expectedBehavior: 'Press Type fast to record keystrokes in one step, then undo.',
  controls: [{ name: 'window', label: 'Group window (ms)', type: 'number', default: 800, min: 0, max: 3000 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const h = new DiagramTextHistory(Number(values.window));
    let text = '';
    out.textContent = 'text is empty, 0 undo steps';
    addButton(target, 'Type fast', () => {
      h.record('n0', text, Date.now() % 1000);
      text += 'a';
      out.textContent = `"${text}", ${h.depth} undo step(s)`;
    });
    addButton(target, 'Undo', () => {
      const u = h.undo(text);
      if (u) text = u.value;
      out.textContent = `"${text}", ${h.depth} undo step(s)`;
    });
  },
});
