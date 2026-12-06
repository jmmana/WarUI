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
    featureId: 'SLID-A08-F11',
    title: 'Scoped theming and inheritance',
    description:
      'Applies scoped data-theme / data-war-theme regions and WarSliderThemeProvider with nested overrides where the nearest theme wins and portals inherit from their owner.',
    expectedBehavior:
      'Each slider follows its nearest theme region with zero global side effects.',
    controls: [
      choice('outer', 'Outer region', 'dark', ['light', 'dark', 'high-contrast']),
      choice('inner', 'Inner region', 'light', ['light', 'dark', 'high-contrast']),
    ],
    render(target, { outer, inner }) {
      const doc = target.ownerDocument;
      const outerSlider = slider(doc, '', [
        ['label', `Outer (${String(outer)})`],
        ['min', '0'],
        ['max', '100'],
        ['value', '35'],
        ['show-value', true],
      ]) as WarSlider;
      const innerSlider = slider(doc, '', [
        ['label', `Inner (${String(inner)})`],
        ['min', '0'],
        ['max', '100'],
        ['value', '75'],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc);
      const innerBox = themeRegion(doc, String(inner), innerSlider);
      const outerBox = themeRegion(doc, String(outer), outerSlider, innerBox, out);

      void Promise.all([outerSlider.updateComplete, innerSlider.updateComplete]).then(() => {
        out.textContent = `Outer resolved="${outerSlider.resolvedTheme}" | Inner resolved="${innerSlider.resolvedTheme}"`;
      });

      target.append(outerBox);
    },
  },
  (frame) =>
    `<div data-theme="dark">\n  ${sliderSource(frame, '', [
      ['label', 'Scoped slider'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
    ])}\n</div>`,
);
