import { diagramSanitizeEnvelope } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A13-F17',
  title: 'Sanitize pasted content',
  description: 'diagramSanitizeEnvelope() strips markup and dangerous keys.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSanitizeEnvelope({ format: 'warui-diagram', version: 1, nodes: [{ id: 'a', x: 0, y: 0, width: 1, height: 1, text: '<b>hi</b><script>x</script>' }], edges: [] }));
  },
});
