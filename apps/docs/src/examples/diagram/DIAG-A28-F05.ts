import { diagramSanitizeSvg } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F05',
  title: 'Sanitized SVG',
  description: 'diagramSanitizeSvg() keeps only allowlisted shapes and attributes.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSanitizeSvg('<svg viewBox="0 0 10 10" onload="x()"><script>x()</script><path d="M0 0 L5 5" fill="url(#a)"/></svg>'));
  },
});
