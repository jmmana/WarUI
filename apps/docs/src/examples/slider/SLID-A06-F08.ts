import type { WarSlider } from '@warlockcode/warui';
import {
  check,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

const BEFORE_SVG =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#334155"/><circle cx="110" cy="90" r="48" fill="#94a3b8"/><text x="20" y="34" fill="#f8fafc" font-size="18" font-family="sans-serif">Original</text></svg>',
  );

const AFTER_SVG =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#0f766e"/><circle cx="110" cy="90" r="48" fill="#fde047"/><text x="20" y="34" fill="#ffffff" font-size="18" font-family="sans-serif">Enhanced</text></svg>',
  );

export default sliderExample(
  {
    featureId: 'SLID-A06-F08',
    title: 'Compare before and after',
    description:
      'Renders aligned before/after image layers with a draggable divider, accessible alt text, keyboard control, and RTL mirroring.',
    expectedBehavior:
      'Dragging the divider or pressing Arrow keys moves the split reveal smoothly across both aligned layers.',
    controls: [check('rtl', 'RTL direction', false)],
    render(target, { rtl }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Photo comparison'],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
      ]) as WarSlider;
      if (rtl) el.setAttribute('dir', 'rtl');
      el.compareImages = {
        beforeSrc: BEFORE_SVG,
        afterSrc: AFTER_SVG,
        beforeAlt: 'Original exposure',
        afterAlt: 'Enhanced exposure',
        beforeLabel: 'Before',
        afterLabel: 'After',
        aspectRatio: '16 / 9',
      };

      const out = readout(doc, 'Split position: 50%');
      el.addEventListener('war-slider-input', () => {
        out.textContent = `Split position: ${el.getRawValue()}%`;
      });

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Photo comparison'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['compare-images', true],
    ]),
);
