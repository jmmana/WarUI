import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  themeRegion,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A08-F03',
    title: 'High-contrast theme',
    description:
      'Dedicated high-contrast theme independent of system mode with thicker borders, doubled focus rings, and non-colour pattern cues on threshold zones.',
    expectedBehavior:
      'Selecting high-contrast strengthens borders, focus rings, and zone patterns.',
    controls: [
      choice('theme', 'Theme', 'high-contrast', [
        'light',
        'dark',
        'high-contrast',
      ]),
    ],
    render(target, { theme }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Thermal limit'],
        ['min', '0'],
        ['max', '100'],
        ['value', '68'],
        ['theme', String(theme)],
        ['show-value', true],
      ]) as WarSlider;
      el.zones = [
        { from: 0, to: 50, tone: 'success', label: 'Safe' },
        { from: 50, to: 80, tone: 'warning', label: 'Warm' },
        { from: 80, to: 100, tone: 'danger', label: 'Critical' },
      ];
      const out = readout(doc);
      void el.updateComplete.then(() => {
        out.textContent = `Resolved theme: ${el.resolvedTheme}`;
      });
      target.append(themeRegion(doc, String(theme), el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Thermal limit'],
      ['min', '0'],
      ['max', '100'],
      ['value', '68'],
      ['theme', 'high-contrast'],
      ['show-value', true],
    ]),
);
