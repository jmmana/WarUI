import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F05',
    title: 'Colour and opacity',
    description: 'Sets colour and opacity with tokens. Contrast stays adequate.',
    expectedBehavior:
      'The colour select picks the default border token, a tone token or transparent. The opacity slider fades the line from 0 to 100%. Invalid colours fall back to the default; invalid opacity falls back to 1.',
    controls: [
      choice('color', 'Colour', 'primary', [
        'default',
        'primary',
        'neutral',
        'success',
        'warning',
        'danger',
        'info',
        'transparent',
      ]),
      { name: 'opacity', label: 'Opacity (%)', type: 'number', default: 100, min: 0, max: 100 },
    ],
    api: [
      {
        kind: 'Attribute',
        name: 'color',
        type: "'default' | WarTone | 'transparent'",
        description:
          'Colour from the --war-color-* tokens. Defaults to --war-color-border.',
      },
      {
        kind: 'Attribute',
        name: 'opacity',
        type: 'number',
        description: 'From 0 to 1. Invalid values fall back to 1.',
      },
    ],
    render(target, { color, opacity }) {
      const doc = target.ownerDocument;
      target.append(
        stage(
          doc,
          divider(doc, [
            ['thickness', '3'],
            ['color', String(color)],
            ['opacity', String(Number(opacity) / 100)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    dividerSource(frame, [
      ['color', 'primary'],
      ['opacity', '0.6'],
    ]),
);
