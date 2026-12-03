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
    featureId: 'DIVI-A06-F12',
    title: 'Token export and strict style policies',
    description:
      'Tokens export as plain CSS; the divider writes styles through the CSSOM.',
    expectedBehavior: 'No inline style attribute is needed.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['label', 'No inline styles']]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['label', 'No inline styles']]),
);
