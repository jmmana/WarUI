import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F09',
    title: 'Rounded and capped ends',
    description: 'Rounds the line ends or adds decorative caps. Shape is data.',
    expectedBehavior:
      'The select draws square ends, rounded ends or a dot at each end of the line. Rounded ends apply to solid lines. An invalid value falls back to square ends.',
    controls: [choice('cap', 'Cap', 'round', ['none', 'round', 'dot'])],
    api: [
      {
        kind: 'Attribute',
        name: 'cap',
        type: "'none' | 'round' | 'dot'",
        description: "End shape. Defaults to 'none'.",
      },
    ],
    render(target, { cap }) {
      const doc = target.ownerDocument;
      target.append(
        stage(
          doc,
          divider(doc, [
            ['thickness', '6'],
            ['color', 'primary'],
            ['cap', String(cap)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    dividerSource(frame, [
      ['thickness', '6'],
      ['cap', 'round'],
    ]),
);
