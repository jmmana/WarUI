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
    featureId: 'TEXTA-A03-F11',
    title: 'Smart quotes and typographic replacements',
    description:
      'Converts straight quotes, double hyphens, and triple dots into typographic characters as you type, reverting on the first Backspace.',
    expectedBehavior:
      'Typing ", \', --, or ... transforms to curly/angular quotes, em-dash, or ellipsis; Backspace immediately reverts the conversion.',
    controls: [
      check('typography', 'Smart typography', true),
      choice('locale', 'Quote locale', 'en', ['en', 'es', 'de']),
    ],
    render(target, { typography, locale }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Editorial copy'],
        ['locale', String(locale)],
        ['placeholder', 'Type "quotes", don\'t, -- or ...'],
        ['hint', 'Press Backspace right after a replacement to revert it.'],
      ];
      if (typography) attrs.push(['typography', true]);
      const el = textArea(doc, '', attrs);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Editorial copy'],
      ['typography', true],
      ['locale', 'en'],
    ]),
);
