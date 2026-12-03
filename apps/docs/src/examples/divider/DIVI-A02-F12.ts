import {
  check,
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A02-F12',
    title: 'Multi-line label wrapping',
    description: 'Wrap long labels onto up to a limited number of lines.',
    expectedBehavior: 'The label wraps and clamps at the limit.',
    controls: [
      {
        name: 'maxLines',
        label: 'Max lines',
        type: 'number',
        default: 2,
        min: 1,
        max: 6,
      },
    ],
    render(target, { maxLines }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        [
          'label',
          'A long label that should wrap onto more than one line when space is short',
        ],
        ['max-lines', String(maxLines)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      [
        'label',
        'A long label that should wrap onto more than one line when space is short',
      ],
      ['max-lines', '2'],
    ]),
);
