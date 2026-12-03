import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F05',
    title: 'Colour and opacity',
    description:
      'Colour comes from the tone vocabulary and opacity from 0 to 1.',
    expectedBehavior:
      'The line takes the tone colour and fades with the opacity value.',
    controls: [
      choice('tone', 'Tone', 'primary', [
        'neutral',
        'primary',
        'success',
        'warning',
        'danger',
        'info',
      ]),
      {
        name: 'opacity',
        label: 'Opacity',
        type: 'number',
        default: 1,
        min: 0,
        max: 1,
      },
    ],
    render(target, { tone, opacity }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['tone', String(tone)],
        ['opacity', String(opacity)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['tone', 'primary'],
      ['opacity', '0.5'],
    ]),
);
