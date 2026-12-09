import {
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A02-F05',
    title: 'Hard and soft limits',
    description:
      'Allows typing past a soft limit while flagging and highlighting the overflow text, and blocks input at the hard limit.',
    expectedBehavior:
      'Characters beyond 40 are highlighted as overflow with a warning; input stops at 60 characters.',
    controls: [
      {
        name: 'text',
        label: 'Post text',
        type: 'text',
        default:
          'Launching our new design system today with full accessibility!',
      },
    ],
    render(target, { text }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Social post'],
        ['soft-limit', '40'],
        ['hard-limit', '60'],
        ['show-count', true],
        ['value', String(text)],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Social post'],
      ['soft-limit', '40'],
      ['hard-limit', '60'],
      ['show-count', true],
    ]),
);
