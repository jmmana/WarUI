import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A04-F04',
    title: 'Track styling and thickness',
    description:
      'Styles the track and active fill with thickness, rounding, and token-driven gradients via `--war-slider-*` custom properties.',
    expectedBehavior:
      'Adjusting the token presets changes track thickness, corner radius, and fill styling live.',
    controls: [
      choice('thickness', 'Thickness', '8px', ['4px', '8px', '14px']),
      choice('radius', 'Rounding', '9999px', ['0px', '4px', '9999px']),
      choice('tone', 'Fill token', 'primary', ['primary', 'success', 'warning']),
    ],
    render(target, { thickness, radius, tone }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Brand track'],
        ['min', '0'],
        ['max', '100'],
        ['value', '65'],
        ['show-value', true],
      ]);
      el.style.setProperty('--war-slider-track-size', String(thickness));
      el.style.setProperty('--war-slider-track-radius', String(radius));
      el.style.setProperty(
        '--war-slider-fill-color',
        `var(--war-color-${String(tone)})`,
      );
      el.style.setProperty(
        '--war-slider-thumb-border',
        `var(--war-color-${String(tone)})`,
      );
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Brand track'],
      ['min', '0'],
      ['max', '100'],
      ['value', '65'],
      ['show-value', true],
    ]),
);
