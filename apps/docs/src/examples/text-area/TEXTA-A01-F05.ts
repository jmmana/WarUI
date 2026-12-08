import {
  check,
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A01-F05',
    title: 'Fixed and fluid width',
    description:
      'Fills its container by default or uses a fixed column width with configurable line wrapping and horizontal scroll.',
    expectedBehavior:
      'Switching to fixed cols sizes by character columns; wrap="off" disables wrapping and scrolls horizontally.',
    controls: [
      check('fixedCols', 'Use fixed cols (32)', false),
      choice('wrap', 'Wrap', 'off', ['soft', 'hard', 'off']),
    ],
    render(target, { fixedCols, wrap }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Code note'],
        ['wrap', String(wrap)],
        [
          'value',
          'const longConfigurationLine = "This line stays on one line when wrap is off and scrolls horizontally";',
        ],
      ];
      if (fixedCols) attrs.push(['cols', '32']);
      target.append(stack(doc, textArea(doc, '', attrs)));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Code note'],
      ['cols', '32'],
      ['wrap', 'off'],
    ]),
);
