import { diagramImageFitRect, diagramImageView } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A02-F12',
  title: 'Image shapes',
  description: 'diagramImageFitRect() places an image with contain, cover, fill or none; diagramImageView() gives the error fallback.',
  expectedBehavior: 'Change the fit and the placed rectangle changes; the error state shows the fallback initials.',
  controls: [{ name: 'fit', label: 'Fit', type: 'select', default: 'contain', options: ['contain', 'cover', 'fill', 'none'].map((v) => ({ value: v, label: v })) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const r = diagramImageFitRect({ width: 100, height: 100 }, { width: 200, height: 100 }, values.fit as 'contain');
    const f = diagramImageView('error', { alt: 'Ada Lovelace', fallback: 'AL' });
    out.textContent = `${values.fit}: ${r.x},${r.y} ${r.width}x${r.height}; error shows "${f.text}" (${f.label})`;
  },
});
