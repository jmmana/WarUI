import { diagramCheckPaste } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F17',
  title: 'Paste pipeline',
  description: 'diagramCheckPaste() sanitizes and limits pasted content.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramCheckPaste('html', '<script>x()</script><b>ok</b>'), diagramCheckPaste('text', 'x'.repeat(2_000_000), 'strict').ok]);
  },
});
