import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A01-F09',
    title: 'Copy multiple values',
    description:
      'Copies the values list joined with a separator (newline by default). unique removes duplicates.',
    expectedBehavior:
      'The copied text contains each value once, separated by a comma and a space.',
    controls: [],
    render(target) {
      const element = copyButton(target, 'Copy emails', [
        ['separator', ', '],
        ['unique', true],
      ]);
      element.values = [
        'ada@example.com',
        'alan@example.com',
        'ada@example.com',
      ];
    },
  },
  (frame) =>
    copyButtonSource(
      frame,
      'Copy emails',
      [
        ['separator', ', '],
        ['unique', true],
      ],
      "el.values = ['ada@example.com', 'alan@example.com'];",
    ),
);
