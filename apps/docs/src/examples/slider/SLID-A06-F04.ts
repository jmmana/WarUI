import type { WarSlider, WarSliderZoomDetail } from '@warlockcode/warui';
import {
  check,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A06-F04',
    title: 'Zoom and scale controls',
    description:
      'Controls viewport zoom with percentage formatting, magnetic snapping to common levels, and Fit / Reset actions.',
    expectedBehavior:
      'Dragging snaps near common zoom levels (50%, 100%, 200%); Fit and Reset buttons jump directly to configured zoom targets.',
    controls: [check('showFit', 'Show Fit button', true)],
    render(target, { showFit }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Canvas zoom'],
        ['show-value', true],
      ]) as WarSlider;
      el.zoom = {
        fitValue: 75,
        defaultValue: 100,
        snapLevels: [25, 50, 75, 100, 150, 200, 300, 400],
        snapRadius: 8,
        showFit: Boolean(showFit),
        showReset: true,
      };

      const viewport = doc.createElement('div');
      viewport.style.overflow = 'hidden';
      viewport.style.padding = 'var(--war-space-md)';
      viewport.style.borderRadius = 'var(--war-radius-md)';
      viewport.style.border = '1px solid var(--war-color-border)';
      viewport.style.background = 'var(--war-color-surface-raised)';

      const box = doc.createElement('div');
      box.style.transformOrigin = 'left center';
      box.style.transition = 'transform 120ms ease';
      box.textContent = 'Map / Canvas preview';
      viewport.append(box);

      const out = readout(doc, 'Zoom: 100%');
      const sync = (note = '') => {
        const pct = el.getRawValue();
        box.style.transform = `scale(${(pct / 100).toFixed(2)})`;
        out.textContent = note ? `Zoom: ${pct}% (${note})` : `Zoom: ${pct}%`;
      };

      el.addEventListener('war-slider-input', () => sync());
      el.addEventListener('war-slider-zoom-fit', (event) => {
        const detail = (event as CustomEvent<WarSliderZoomDetail>).detail;
        sync(`action=${detail.action}`);
      });
      el.addEventListener('war-slider-zoom-reset', (event) => {
        const detail = (event as CustomEvent<WarSliderZoomDetail>).detail;
        sync(`action=${detail.action}`);
      });

      sync();
      target.append(stack(doc, el, viewport, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Canvas zoom'],
      ['zoom', true],
      ['show-value', true],
    ]),
);
