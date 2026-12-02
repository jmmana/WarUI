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
    featureId: 'DIVI-A06-F03',
    title: 'High-contrast theme',
    description: 'Use the dedicated high-contrast theme.',
    expectedBehavior: 'The line and label use the high-contrast palette.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Contrast'],
        ['theme', 'high-contrast'],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Contrast'],
      ['theme', 'high-contrast'],
    ]),
);
