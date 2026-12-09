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
    featureId: 'TEXTA-A03-F04',
    title: 'Templates and snippets',
    description:
      'Inserts reusable text templates with fillable placeholders via menu or inline shortcut, jumping between placeholders with Tab.',
    expectedBehavior:
      'Insert a template from the menu or type /thanks + Space; press Tab to move between placeholders and Esc to finish.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Support reply'],
        ['hint', 'Use the Insert template button or type /thanks + Space.'],
      ]) as HTMLElement & {
        snippets: unknown[];
        insertSnippet: (id: string) => boolean;
      };
      el.snippets = [
        {
          id: 'thanks',
          label: 'Ticket resolved',
          shortcut: '/thanks',
          body: 'Hi {{customer:there}}, ticket #{{ticketId:1042}} is resolved. Let us know if you need anything else!',
        },
        {
          id: 'followup',
          label: 'Schedule follow-up',
          shortcut: '/follow',
          body: 'Hi {{name}}, following up on {{topic}} for {{date:tomorrow}}.',
        },
      ];
      const status = readout(doc, 'Pick a template to start filling placeholders.');
      el.addEventListener('war-text-area-snippet-insert', (e) => {
        const detail = (
          e as CustomEvent<{ snippet: { label: string }; placeholderCount: number }>
        ).detail;
        status.textContent = `Inserted "${detail.snippet.label}" (${detail.placeholderCount} placeholders).`;
      });
      const bar = actions(doc, [
        {
          label: 'Insert Ticket resolved',
          onClick: () => el.insertSnippet('thanks'),
        },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Support reply'],
      ['hint', 'Supports reusable snippets with Tab-navigable placeholders.'],
    ]),
);
