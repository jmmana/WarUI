import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A02-F02',
    title: 'Character counting rules',
    description:
      'Counts by visible grapheme clusters, Unicode code points, UTF-16 code units, or UTF-8 bytes so emoji and combining marks follow an explicit rule.',
    expectedBehavior:
      'Switching countMode updates the counter immediately for emoji, combining accents, and newlines.',
    controls: [
      choice('mode', 'Count mode', 'grapheme', [
        'grapheme',
        'codepoint',
        'utf16',
        'byte',
      ]),
    ],
    render(target, { mode }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Status update'],
        ['show-count', true],
        ['count-mode', String(mode)],
        ['value', 'Hello 👋🏽 cafe\u0301'],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Status update'],
      ['show-count', true],
      ['count-mode', 'grapheme'],
      ['value', 'Hello 👋🏽 cafe\u0301'],
    ]),
);
