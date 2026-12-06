import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  logEvents,
  preformatted,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A10-F01',
    title: 'Plain JavaScript usage',
    description:
      'Works as a standard custom element with properties, attributes, methods, and standard DOM events without a build step, including late upgrade, cloning, and DOM moves.',
    expectedBehavior:
      'Changing attributes updates the slider and logs standard CustomEvent payloads.',
    controls: [
      choice('attribute', 'Attribute preset', 'default', [
        'default',
        'step-10',
        'disabled',
        'readonly',
      ]),
    ],
    render(target, { attribute }) {
      const doc = target.ownerDocument;
      const attrs: Array<[string, string | true]> = [
        ['label', 'Master gain'],
        ['min', '0'],
        ['max', '100'],
        ['value', '40'],
        ['show-value', true],
      ];
      if (attribute === 'step-10') {
        attrs.push(['step', '10'], ['ticks', '10']);
      } else if (attribute === 'disabled') {
        attrs.push(['disabled', true]);
      } else if (attribute === 'readonly') {
        attrs.push(['readonly', true]);
      }

      const el = slider(doc, '', attrs) as WarSlider;
      const markup = preformatted(
        doc,
        `<war-slider label="Master gain" min="0" max="100" value="40" show-value${
          attribute === 'step-10'
            ? ' step="10" ticks="10"'
            : attribute !== 'default'
              ? ` ${attribute}`
              : ''
        }></war-slider>`,
      );
      target.append(stack(doc, el, markup));
      logEvents(target, el, ['war-slider-input', 'war-slider-change']);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Master gain'],
      ['min', '0'],
      ['max', '100'],
      ['value', '40'],
      ['show-value', true],
    ]),
);
