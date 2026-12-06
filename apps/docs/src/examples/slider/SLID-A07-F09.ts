import type { WarSlider, WarSliderForcedColors } from '@warlockcode/warui';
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
    featureId: 'SLID-A07-F09',
    title: 'High contrast and forced colours',
    description:
      'Renders borders, thumbs, focus rings, active selection, and hatched zone patterns using system colors in forced-colors mode.',
    expectedBehavior:
      'Toggling the forced-colors preview renders every zone, marker, preset selection, and focus ring without relying on color alone.',
    controls: [
      choice('preview', 'Forced-colors preview', 'active', [
        'active',
        'auto',
        'none',
      ]),
    ],
    render(target, { preview }) {
      const doc = target.ownerDocument;
      const mode = String(preview) as WarSliderForcedColors;
      const el = slider(doc, '', [
        ['label', 'Contrast preview'],
        ['min', '0'],
        ['max', '100'],
        ['value', '75'],
        ['forced-colors', mode],
        ['show-value', true],
      ]) as WarSlider;
      el.zones = [
        { from: 0, to: 45, label: 'Safe', tone: 'success' },
        { from: 45, to: 80, label: 'Warm', tone: 'warning' },
        { from: 80, to: 100, label: 'Limit', tone: 'danger' },
      ];
      el.presets = [
        { label: 'Low', value: 25 },
        { label: 'High', value: 75 },
      ];

      const out = readout(doc, `forced-colors="${mode}"`);
      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Contrast preview'],
      ['min', '0'],
      ['max', '100'],
      ['value', '75'],
      ['forced-colors', 'active'],
      ['show-value', true],
    ]),
);
