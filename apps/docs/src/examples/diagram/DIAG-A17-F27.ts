import { diagramNavigationText } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F27',
  title: 'Localized navigation UI',
  description: 'diagramNavigationText() localizes strings and mirrors corners for RTL.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['en', 'ar'].map((l) => { const t = diagramNavigationText('minimap', l, { ar: { minimap: 'الخريطة المصغرة' } }); return [t.text, t.dir, t.mirrorCorner('bottom-right')]; }));
  },
});
