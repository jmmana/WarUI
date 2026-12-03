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
    featureId: 'DIVI-A04-F01',
    title: 'Decorative versus semantic',
    description:
      'Choose whether the line is exposed as a separator or hidden from assistive tools.',
    expectedBehavior: 'Decorative lines get role none and aria-hidden.',
    controls: [check('decorative', 'Decorative', false)],
    render(target, { decorative }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Section'],
        ['decorative', decorative === true],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Section'],
      ['decorative', false],
    ]),
);
