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
    featureId: 'SLID-A08-F02',
    title: 'Light, dark and auto themes',
    description:
      'Ships complete light and dark themes plus auto mode that follows the nearest theme region or system colour scheme in pure CSS without flicker.',
    expectedBehavior:
      'Switching theme updates colours and resolvedTheme immediately.',
    controls: [
      choice('theme', 'Theme', 'auto', ['light', 'dark', 'auto']),
    ],
    render(target, { theme }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Adaptive brightness'],
        ['min', '0'],
        ['max', '100'],
        ['value', '55'],
        ['theme', String(theme)],
        ['show-value', true],
      ]) as WarSlider;
      el.marks = [
        { value: 0, label: 'Min' },
        { value: 50, label: 'Mid' },
        { value: 100, label: 'Max' },
      ];
      const out = readout(doc);
      void el.updateComplete.then(() => {
        out.textContent = `theme="${el.theme}" -> resolvedTheme="${el.resolvedTheme}"`;
      });
      target.append(themeRegion(doc, String(theme), el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Adaptive brightness'],
      ['min', '0'],
      ['max', '100'],
      ['value', '55'],
      ['theme', 'dark'],
      ['show-value', true],
    ]),
);
