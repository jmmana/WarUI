import {
  check,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A09-F11',
    title: 'Pseudo-locale and layout testing',
    description:
      'Expands visible labels, placeholders, hints, and built-in messages inside brackets and flags untranslated keys via `pseudo-locale` while keeping screen-reader labels clean.',
    expectedBehavior:
      'Toggling pseudo-locale visibly lengthens UI text and marks untranslated strings without affecting assistive labels.',
    controls: [check('pseudoLocale', 'Pseudo-locale mode', true)],
    render(target, { pseudoLocale }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Feedback summary'],
        ['placeholder', 'Describe your layout issue'],
        ['hint', 'Keep labels resilient to 30% expansion'],
        ['locale', 'ja'],
        ['show-count', true],
        ...(pseudoLocale ? ([['pseudo-locale', true]] as [string, true][]) : []),
      ];
      const el = textArea(doc, '', attrs);
      const status = readout(
        doc,
        `pseudo-locale=${String(Boolean(pseudoLocale))} (untranslated strings marked visually, not spoken)`,
      );
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Feedback summary'],
      ['pseudo-locale', true],
      ['show-count', true],
    ]),
);
