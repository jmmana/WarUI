import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A11-F09',
    title: 'Resize and container responsiveness',
    description:
      'Responds to container dimensions via a shared ResizeObserver, skips redundant or zero-size hidden containers, and adapts ticks/labels while keeping reading order.',
    expectedBehavior:
      'Resizing the container adapts the detail tier between full, compact, and minimal without flicker.',
    controls: [
      choice('width', 'Container width', '320px', ['320px', '220px', '140px']),
      choice('resizeMode', 'Resize mode', 'auto', [
        'auto',
        'full',
        'compact',
        'minimal',
      ]),
    ],
    render(target, { width, resizeMode }) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      box.style.inlineSize = String(width);
      box.style.maxInlineSize = '100%';
      box.style.padding = 'var(--war-space-sm)';
      box.style.border = '1px solid var(--war-color-border)';
      box.style.borderRadius = 'var(--war-radius-sm)';

      const el = slider(doc, '', [
        ['label', 'Adaptive slider'],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['ticks', '25'],
        ['minor-ticks', '1'],
        ['end-labels', true],
        ['responsive', true],
        ['min-size', '160'],
        ['resize-mode', String(resizeMode)],
        ['show-value', true],
      ]) as WarSlider;

      box.append(el);
      const out = readout(doc, `width=${width} · resizeMode=${resizeMode}`);
      target.append(stack(doc, box, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Adaptive slider'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['ticks', '25'],
      ['end-labels', true],
      ['responsive', true],
      ['min-size', '160'],
      ['resize-mode', String(frame.resizeMode)],
      ['show-value', true],
    ]),
);
