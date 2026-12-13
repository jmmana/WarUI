import { diagramCheckFile } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F18',
  title: 'Dropped files',
  description: 'diagramCheckFile() checks extension, MIME type and signature.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([{ name: 'a.png', type: 'image/png', bytes: [0x89, 0x50, 0x4e, 0x47] }, { name: 'a.png', type: 'image/png', bytes: [1, 2] }, { name: 'a.exe', type: '', bytes: [] }].map((f) => diagramCheckFile(f)));
  },
});
