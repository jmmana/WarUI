import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A04-F05',
    title: 'Floating and inline labels',
    description:
      'Animates a floating label above the first line on focus or input (respecting prefers-reduced-motion), or places it inline inside the container.',
    expectedBehavior:
      'Focusing or typing floats the label cleanly without overlapping toolbars, prefixes, or text content.',
    controls: [
      choice('labelPlacement', 'Label placement', 'floating', [
        'floating',
        'inside',
        'above',
      ]),
    ],
    render(target, { labelPlacement }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Project summary'],
        ['label-placement', String(labelPlacement)],
        ['rows', '3'],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Project summary'],
      ['floating-label', true],
      ['rows', '3'],
    ]),
);
