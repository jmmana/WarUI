import {
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A06-F03',
    title: 'Support ticket description',
    description:
      'Guides users with data-driven prompts and an auto-updating checklist alongside a character counter and attachment support.',
    expectedBehavior:
      'Clicking a prompt chip inserts the section heading; typing marks matching checklist items complete.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['pattern', 'ticket'],
        ['label', 'Issue description'],
        ['placeholder', 'Describe steps to reproduce, expected and actual results…'],
      ]) as HTMLElement & { prompts: unknown[] };
      el.prompts = [
        {
          id: 'steps',
          label: 'Steps to reproduce',
          snippet: '## Steps to reproduce\n1. ',
          keywords: ['steps', 'reproduce'],
        },
        {
          id: 'expected',
          label: 'Expected result',
          snippet: '## Expected result\n',
          keywords: ['expected'],
        },
        {
          id: 'actual',
          label: 'Actual result',
          snippet: '## Actual result\n',
          keywords: ['actual'],
        },
      ];
      const status = readout(doc, 'Click a prompt chip to insert a template section.');
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['pattern', 'ticket'],
      ['label', 'Issue description'],
    ]),
);
