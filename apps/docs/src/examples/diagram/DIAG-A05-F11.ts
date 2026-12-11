import { diagramEditorKeyAction, diagramEditorLines } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F11',
  title: 'Multi-line editing',
  description: 'diagramEditorKeyAction() maps Enter and Shift+Enter; diagramEditorLines() grows the editor.',
  expectedBehavior: 'Choose which key inserts a newline; the readout shows the action for plain Enter and Shift+Enter.',
  controls: [{ name: 'newline', label: 'Newline key', type: 'select', default: 'shift-enter', options: ['shift-enter','enter'].map((v) => ({ value: v, label: v })) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const nl = values.newline as 'enter';
    out.textContent = `Enter: ${diagramEditorKeyAction('Enter', {}, nl)}; Shift+Enter: ${diagramEditorKeyAction('Enter', { shift: true }, nl)}; 3 lines need ${diagramEditorLines('a\nb\nc')} rows`;
  },
});
