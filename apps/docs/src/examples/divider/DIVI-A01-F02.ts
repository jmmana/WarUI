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
    featureId: 'DIVI-A01-F02',
    title: 'Vertical divider',
    description:
      'A vertical divider fills the height of its flex parent, for example in a toolbar.',
    expectedBehavior:
      'The line stretches to the height of the row and separates the two items.',
    controls: [
      choice('orientation', 'Orientation', 'vertical', [
        'horizontal',
        'vertical',
      ]),
    ],
    render(target, { orientation }) {
      const doc = target.ownerDocument;
      target.append(
        stage(
          doc,
          'row',
          text(doc, 'Left'),
          divider(doc, '', [['orientation', String(orientation)]]),
          text(doc, 'Right'),
        ),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['orientation', 'vertical']]),
);
