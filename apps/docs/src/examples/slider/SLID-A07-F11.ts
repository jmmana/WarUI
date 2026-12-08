import type {
  WarSlider,
  WarSliderSize,
  WarSliderTouchTargets,
} from '@warlockcode/warui';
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
    featureId: 'SLID-A07-F11',
    title: 'Touch and magnification',
    description:
      'Enforces minimum accessible target sizes, supports large touch targets, and wraps cleanly under 400% zoom or large text without horizontal scrolling.',
    expectedBehavior:
      'Changing zoom simulation width or size keeps all controls reachable, non-overlapping, and free of horizontal overflow.',
    controls: [
      choice('zoom', 'Viewport width (zoom)', 'normal', ['normal', 'zoom-4x']),
      choice('size', 'Slider size', 'md', ['sm', 'md', 'lg']),
      choice('touchTargets', 'Touch targets', 'large', [
        'auto',
        'comfortable',
        'large',
      ]),
    ],
    render(target, { zoom, size, touchTargets }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Accessible touch & zoom'],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['size', String(size) as WarSliderSize],
        ['touch-targets', String(touchTargets) as WarSliderTouchTargets],
        ['buttons', true],
        ['show-value', true],
      ]) as WarSlider;

      const box = stack(doc, el);
      if (zoom === 'zoom-4x') {
        box.style.maxInlineSize = '20rem';
        box.style.fontSize = '1.25rem';
      }
      const out = readout(
        doc,
        `zoom=${String(zoom)}, size=${String(size)}, touchTargets=${String(touchTargets)}`,
      );
      box.append(out);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Accessible touch & zoom'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['size', 'lg'],
      ['touch-targets', 'large'],
      ['buttons', true],
      ['show-value', true],
    ]),
);
