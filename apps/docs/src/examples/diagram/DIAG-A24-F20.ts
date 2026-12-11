import { DiagramImeSession, diagramEditorKeyDuringIme } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F20',
  title: 'IME composition',
  description: 'Enter, Escape and arrows are ignored while composing.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const s = new DiagramImeSession(); s.handle('compositionstart'); const during = diagramEditorKeyDuringIme(s, 'Enter'); s.handle('compositionend', '你好'); return { during, after: diagramEditorKeyDuringIme(s, 'Enter'), text: s.text }; })());
  },
});
