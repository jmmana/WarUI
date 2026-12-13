import { diagramClipboardAnnounce } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A13-F27',
  title: 'Keyboard and screen-reader path',
  description: 'diagramClipboardAnnounce() gives messages for each step.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['copy', 'cut', 'paste', 'duplicate'] as const).map((a) => diagramClipboardAnnounce(a, 2)));
  },
});
