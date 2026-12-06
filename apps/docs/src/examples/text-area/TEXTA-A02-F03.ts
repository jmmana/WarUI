import {
  check,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A02-F03',
    title: 'Word and line counts',
    description:
      'Displays locale-aware word count, line count, and estimated reading time alongside the character counter.',
    expectedBehavior:
      'Typing updates word, line, and reading-time counters together while linking them via aria-describedby.',
    controls: [
      {
        name: 'text',
        label: 'Draft text',
        type: 'text',
        default:
          'Write clear, concise release notes.\nInclude links like https://warlockcode.com for details.',
      },
      check('showWords', 'Show words & reading time', true),
      check('showLines', 'Show lines', true),
    ],
    render(target, { text, showWords, showLines }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Article draft'],
        ['show-count', true],
        ['value', String(text)],
      ];
      if (showWords) attrs.push(['show-words', true]);
      if (showLines) attrs.push(['show-lines', true]);
      target.append(stack(doc, textArea(doc, '', attrs)));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Article draft'],
      ['show-count', true],
      ['show-words', true],
      ['show-lines', true],
      [
        'value',
        'Write clear, concise release notes.\nInclude links like https://warlockcode.com for details.',
      ],
    ]),
);
