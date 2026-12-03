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
    featureId: 'DIVI-A01-F10',
    title: 'Pattern and ornament lines',
    description: 'Draw a wavy or zigzag pattern between sections.',
    expectedBehavior: 'The pattern repeats along the line in the line colour.',
    controls: [
      choice('pattern', 'Pattern', 'wavy', ['none', 'wavy', 'zigzag']),
    ],
    render(target, { pattern }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['pattern', String(pattern)]]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['pattern', 'wavy']]),
);
