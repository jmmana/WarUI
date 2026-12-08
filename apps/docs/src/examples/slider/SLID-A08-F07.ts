import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  preformatted,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A08-F07',
    title: 'Brand theming kit',
    description:
      'createSliderTheme() / createTheme() and the brand property derive a full theme from a brand colour, radius, and font while auditing contrast for every state.',
    expectedBehavior:
      'Updating brand colour or radius re-themes the slider and prints contrast pass/fail results plus copyable CSS tokens.',
    controls: [
      {
        name: 'color',
        label: 'Brand colour',
        type: 'text',
        default: '#0f766e',
      },
      choice('radius', 'Radius', '0.5rem', ['0', '0.25rem', '0.5rem', '1rem']),
    ],
    render(target, { color, radius }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Brand accent'],
        ['min', '0'],
        ['max', '100'],
        ['value', '64'],
        ['show-value', true],
      ]) as WarSlider;
      el.brand = { color: String(color), radius: String(radius) };

      const report = preformatted(doc);
      void el.updateComplete.then(async () => {
        const { createSliderTheme } = await import('@warlockcode/warui');
        try {
          const built = createSliderTheme({
            color: String(color),
            radius: String(radius),
          });
          const lines = built.contrast.map(
            (c) =>
              `${c.pass ? 'PASS' : 'FAIL'} ${c.ratio}:1 (needs ${c.required}:1) ${c.name}`,
          );
          report.textContent = `${lines.join('\n')}\n\n${built.css('.brand')}`;
        } catch (err) {
          report.textContent =
            err instanceof Error ? err.message : 'Invalid brand colour.';
        }
      });

      target.append(stack(doc, el, report));
    },
  },
  (frame) =>
    `${sliderSource(frame, '', [
      ['label', 'Brand accent'],
      ['min', '0'],
      ['max', '100'],
      ['value', '64'],
    ])}\n/* createSliderTheme({ color: '#0f766e', radius: '0.5rem' }) */`,
);
