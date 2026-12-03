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
    featureId: 'DIVI-A04-F04',
    title: 'Conditional visibility',
    description: 'Hide the divider when a neighbour is empty.',
    expectedBehavior: 'No orphan line shows beside empty content.',
    controls: [check('hideWhenEmpty', 'Hide when empty', true)],
    render(target, { hideWhenEmpty }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['hide-when-empty', hideWhenEmpty === true],
      ]);
      target.append(text(doc, 'Content'), el, doc.createElement('p'));
      return;
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['hide-when-empty', true]]),
);
