import {
  actions,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A05-F05',
    title: 'Comments and annotations on text',
    description:
      'Attaches notes to selected text ranges with highlighted markers and expandable reply threads that stay aligned as text changes.',
    expectedBehavior:
      'Clicking a marker opens the annotation thread with replies and resolve controls; selecting text lets reviewers attach a comment.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Reviewed proposal'],
        ['annotatable', true],
        [
          'value',
          'The rollout begins Monday with staged regional verification.',
        ],
      ]) as HTMLElement & {
        annotations: unknown[];
        addAnnotation?: (input: {
          start?: number;
          end?: number;
          body: string;
          author?: string;
        }) => unknown;
      };
      el.annotations = [
        {
          id: 'ann-demo-1',
          start: 19,
          end: 25,
          quote: 'Monday',
          author: 'Maya',
          body: 'Confirm exact UTC cutover window.',
          replies: [{ id: 'r1', author: 'Alex', body: '09:00 UTC works.' }],
        },
      ];
      const status = readout(
        doc,
        'Select a marker below the field to view its thread.',
      );
      const bar = actions(doc, [
        {
          label: 'Annotate selection',
          onClick: async () => {
            await el.addAnnotation?.({
              body: 'Reviewer note attached.',
              author: 'Reviewer',
            });
            status.textContent = 'Added annotation to current selection.';
          },
        },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Reviewed proposal'],
      ['annotatable', true],
      ['value', 'The rollout begins Monday with staged regional verification.'],
    ]),
);
