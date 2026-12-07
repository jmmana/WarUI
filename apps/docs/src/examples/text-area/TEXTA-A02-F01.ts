import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A02-F01',
    title: 'Maximum length with counter',
    description:
      'Shows a live counter of characters used and allowed, enforcing the maximum length and warning near the limit.',
    expectedBehavior:
      'Typing updates the counter live, turns it to warning near the limit, and blocks or cleanly truncates input at the maximum.',
    controls: [
      {
        name: 'text',
        label: 'Bio text',
        type: 'text',
        default: 'Product designer & accessibility advocate 👋🏽',
      },
      choice('maxLength', 'Max length', '60', ['30', '60', '300']),
    ],
    render(target, { text, maxLength }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Bio'],
        ['max-length', String(maxLength)],
        ['show-count', true],
        ['value', String(text)],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Bio'],
      ['max-length', '300'],
      ['show-count', true],
      ['value', 'Product designer & accessibility advocate 👋🏽'],
    ]),
);
