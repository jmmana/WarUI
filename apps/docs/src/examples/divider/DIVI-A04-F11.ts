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
    featureId: 'DIVI-A04-F11',
    title: 'Accessibility of labelled lines',
    description: 'A labelled divider is a separator with a name.',
    expectedBehavior: 'The label becomes the accessible name.',
    controls: [check('decorative', 'Decorative', false)],
    render(target, { decorative }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Chapter'],
        ['decorative', decorative === true],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Chapter'],
      ['decorative', false],
    ]),
);
