import { DIAGRAM_CSS_PARTS, diagramTokenVar } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F21',
  title: 'Tokens and parts',
  description: 'Theme tokens are CSS custom properties; parts name the shadow internals.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ parts: DIAGRAM_CSS_PARTS, vars: ['node.fill', 'edge.stroke'].map((t) => diagramTokenVar(t)) });
  },
});
