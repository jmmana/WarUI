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
    featureId: 'DIVI-A06-F09',
    title: 'Typography and number styling',
    description: 'Control label font tokens; numbers use tabular figures.',
    expectedBehavior: 'The count aligns with tabular figures.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'items'],
        ['count', '1234'],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'items'],
      ['count', '1234'],
    ]),
);
