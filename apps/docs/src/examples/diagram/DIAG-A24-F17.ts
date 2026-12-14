import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F17',
  title: 'Direction-aware keyboard navigation',
  description: 'Roving-focus navigation follows reading direction: in rtl the next node in a left-to-right flow is reached with ArrowLeft.',
  expectedBehavior: 'Focus a node and press ArrowRight or ArrowLeft; the readout names the node reached. In rtl the arrows are swapped relative to the flow.',
  controls: [{ name: 'dir', label: 'textDirection', type: 'select', default: 'rtl', options: selectOptions(['ltr', 'rtl']) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    el.textDirection = String(values.dir) as 'ltr' | 'rtl';
    const out = addReadout(target);
    el.addEventListener('war-navigate', (e) => {
      const d = (e as CustomEvent<{ from: string; to: string | null; direction: string }>).detail;
      out.textContent = d.direction + ': ' + d.from + ' -> ' + String(d.to);
    });
    setTimeout(() => {
      out.textContent = 'Forward key: ' + (el.extras.getDirection() === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
    });
  },
});
