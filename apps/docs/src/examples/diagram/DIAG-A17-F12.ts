import { DiagramDrill } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F12',
  title: 'Drill history and URL',
  description: 'Back and forward through levels; the path mirrors the URL hash.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const d = new DiagramDrill(); d.into('a', 'A'); d.into('b', 'B'); const hash = d.toHash(); d.goBack(); return { hash, back: d.toHash(), parsed: DiagramDrill.fromHash(hash) }; })());
  },
});
