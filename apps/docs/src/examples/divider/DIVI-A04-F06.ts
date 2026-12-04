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
    featureId: 'DIVI-A04-F06',
    title: 'Divider in chat and feeds',
    description: 'Show a new-messages marker with a count.',
    expectedBehavior: 'The marker uses the danger tone.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'new messages'],
        ['count', '3'],
        ['pattern', 'unread'],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'new messages'],
      ['count', '3'],
      ['pattern', 'unread'],
    ]),
);
