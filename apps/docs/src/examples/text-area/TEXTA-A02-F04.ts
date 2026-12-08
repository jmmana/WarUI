import {
  actions,
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A02-F04',
    title: 'Minimum length and required',
    description:
      'Validates required input and minimum character length with translatable messages and a counter against the minimum.',
    expectedBehavior:
      'Leaving the field empty or shorter than 50 characters reports a clear error; reaching the minimum clears it.',
    controls: [
      choice('rule', 'Validation rule', 'both', ['both', 'required', 'minLength']),
    ],
    render(target, { rule }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Product review'],
        ['show-count', true],
        ['validate-on', 'always'],
        ['value', 'Great quality!'],
      ];
      if (rule === 'both' || rule === 'required') attrs.push(['required', true]);
      if (rule === 'both' || rule === 'minLength')
        attrs.push(['min-length', '50']);

      const el = textArea(doc, '', attrs) as HTMLElement & {
        reportValidity: () => boolean;
        reset: () => void;
      };
      const bar = actions(doc, [
        { label: 'Validate', onClick: () => el.reportValidity() },
        { label: 'Reset', onClick: () => el.reset() },
      ]);
      target.append(stack(doc, el, bar));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Product review'],
      ['required', true],
      ['min-length', '50'],
      ['show-count', true],
      ['validate-on', 'always'],
    ]),
);
