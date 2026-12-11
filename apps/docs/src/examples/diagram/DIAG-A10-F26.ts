import { diagramAlignmentAnnounce, diagramAlignmentInfo } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F26',
  title: 'Alignment announcements',
  description: 'diagramAlignmentAnnounce() and diagramAlignmentInfo() give screen-reader text.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramAlignmentAnnounce('align', 'left'), diagramAlignmentInfo({ id: 'n', x: 0, y: 0, width: 10, height: 10 }, [{ id: 'a', x: 0, y: 40, width: 10, height: 10 }])]);
  },
});
