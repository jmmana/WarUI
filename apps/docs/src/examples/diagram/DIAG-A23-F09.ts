import { diagramKeyboardMove } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F09',
  title: 'Keyboard move and resize',
  description: 'diagramKeyboardMove() uses fine, normal and coarse steps.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([{}, { alt: true }, { shift: true, grid: 10 }, { resize: true }].map((o) => diagramKeyboardMove('ArrowRight', o)));
  },
});
