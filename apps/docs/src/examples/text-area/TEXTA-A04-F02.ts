import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A04-F02',
    title: 'Variants: outlined, filled and underline',
    description:
      'Switches between outlined, filled, underline, and borderless surface treatments live without altering input behavior or theme contrast.',
    expectedBehavior:
      'Selecting a variant updates borders and surface fill immediately while preserving text, focus, and validation behavior.',
    controls: [
      choice('variant', 'Variant', 'outlined', [
        'outlined',
        'filled',
        'underline',
        'borderless',
      ]),
    ],
    render(target, { variant }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Description'],
        ['variant', String(variant)],
        ['placeholder', 'Write details here…'],
        ['value', 'Live variant switching keeps your draft intact.'],
      ]);
      const status = readout(doc, `Variant: ${String(variant)}`);
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Description'],
      ['variant', 'filled'],
      ['placeholder', 'Write details here…'],
    ]),
);
