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
    featureId: 'TEXTA-A05-F07',
    title: 'Real-time collaboration hooks',
    description:
      'Renders remote collaborator cursors and applies remote text edits from a host sync layer while keeping the local caret stable.',
    expectedBehavior:
      'Applying a remote edit updates the text and shifts or preserves the local caret without losing selection position.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Shared note'],
        ['value', 'Team agenda: review milestones and ship checklist.'],
      ]) as HTMLElement & {
        cursors: unknown[];
        applyRemoteChange?: (change: {
          start: number;
          end: number;
          text: string;
          author?: string;
        }) => boolean;
      };
      el.cursors = [
        { id: 'u1', name: 'Jordan', index: 13, selectionEnd: 19, tone: 'primary' },
        { id: 'u2', name: 'Priya', index: 35, tone: 'success' },
      ];
      const status = readout(doc, 'Active remote cursors shown above.');
      const bar = actions(doc, [
        {
          label: 'Simulate remote edit',
          onClick: async () => {
            await el.applyRemoteChange?.({
              start: 0,
              end: 0,
              text: '[Live] ',
              author: 'Jordan',
            });
            status.textContent = 'Applied remote edit from Jordan.';
          },
        },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Shared note'],
      ['value', 'Team agenda: review milestones and ship checklist.'],
    ]),
);
