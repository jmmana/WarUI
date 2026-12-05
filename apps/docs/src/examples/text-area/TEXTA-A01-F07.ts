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
    featureId: 'TEXTA-A01-F07',
    title: 'Placeholder and label',
    description:
      'Displays a placeholder and a linked label positioned above, inside, or floating smoothly on focus and input.',
    expectedBehavior:
      'Switching placement moves the linked label; floating mode raises the label when focused or populated.',
    controls: [
      choice('placement', 'Label placement', 'floating', [
        'above',
        'inside',
        'floating',
      ]),
      check('showPlaceholder', 'Show placeholder', true),
    ],
    render(target, { placement, showPlaceholder }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Project summary'],
        ['label-placement', String(placement)],
      ];
      if (placement === 'floating') attrs.push(['floating-label', true]);
      if (showPlaceholder)
        attrs.push(['placeholder', 'Describe the goals and milestones...']);
      target.append(stack(doc, textArea(doc, '', attrs)));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Project summary'],
      ['floating-label', true],
      ['placeholder', 'Describe the goals and milestones...'],
    ]),
);
