import { diagramSanitizeForExport } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F19',
  title: 'Sanitized exports',
  description: 'diagramSanitizeForExport() escapes label text.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSanitizeForExport(['<script>x()</script>', 'Fine']));
  },
});
