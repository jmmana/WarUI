import { diagramLinkStyle } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F09',
  title: 'Link tokens and presets',
  description: 'diagramLinkStyle() merges defaults, a named preset and overrides.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramLinkStyle(undefined, {}), diagramLinkStyle('dependency', { dependency: { dash: '4 2', arrow: 'open' } }, { width: 3 })]);
  },
});
