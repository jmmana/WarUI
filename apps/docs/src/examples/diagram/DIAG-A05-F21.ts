import { labelDetailForZoom, shortenLabel } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F21',
  title: 'Zoom-aware label detail',
  description: 'Labels show in full at a readable zoom, a short form when small and nothing when illegible, so zooming out never leaves unreadable text.',
  expectedBehavior: 'Zooming the diagram updates the readout between full, short and hidden.',
  controls: [{ name: 'zoom', label: 'Zoom', type: 'number', default: 0.5, min: 0.1, max: 2 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 8);
    el.zoomAt(Number(values.zoom));
    const out = addReadout(target);
    const show = () => {
      const detail = labelDetailForZoom(el.viewport.zoom);
      out.textContent = 'zoom ' + el.viewport.zoom.toFixed(2) + ': ' + detail + ' -> ' + (detail === 'full' ? 'Purchase approval' : detail === 'short' ? shortenLabel('Purchase approval', 8) : '(hidden)');
    };
    el.addEventListener('war-viewport-change', show);
    setTimeout(show);
  },
});
