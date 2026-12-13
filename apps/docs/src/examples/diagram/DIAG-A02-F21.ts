import { diagramLockAspectRatio, diagramAutoSize } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A02-F21',
  title: 'Aspect ratio lock and auto-size',
  description: 'diagramLockAspectRatio() and diagramAutoSize() keep proportions and fit content inside min and max.',
  expectedBehavior: 'Change the ratio to resize node n0; auto-size clamps to its max width.',
  controls: [{ name: 'ratio', label: 'Aspect ratio', type: 'number', default: 1, min: 0.25, max: 4 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const s = diagramLockAspectRatio({ width: 100, height: 100 }, Number(values.ratio));
    el.model.updateNode('n0', { width: s.width, height: s.height });
    const a = diagramAutoSize({ minWidth: 60, maxWidth: 160 }, { width: 240, height: 20 }, 8);
    out.textContent = `locked ${s.width}x${s.height}; auto-size ${a.width}x${a.height}`;
  },
});
