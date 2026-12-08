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
    featureId: 'TEXTA-A05-F08',
    title: 'Mentions notify and resolve',
    description:
      'Resolves mentions into stable user IDs for host notifications while preserving readable display names in the field.',
    expectedBehavior:
      'Selecting or typing mentions emits war-text-area-mentions-change and returns stable IDs via resolveMentions().',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Review comment'],
        ['value', 'Please check @alice and @bob before merge.'],
      ]) as HTMLElement & {
        mentions: unknown[];
        getMentionIds?: () => readonly string[];
      };
      el.mentions = [
        { id: 'usr_101', label: 'Alice', value: 'alice', trigger: '@' },
        { id: 'usr_202', label: 'Bob', value: 'bob', trigger: '@' },
      ];
      const status = readout(doc, 'Type @ to mention or click Resolve IDs.');
      const bar = actions(doc, [
        {
          label: 'Resolve IDs',
          onClick: () => {
            const ids = el.getMentionIds?.() ?? [];
            status.textContent = `Resolved IDs to notify: ${ids.join(', ') || 'none'}`;
          },
        },
      ]);
      el.addEventListener('war-text-area-mentions-change', (e) => {
        const d = (e as CustomEvent<{ ids: readonly string[] }>).detail;
        status.textContent = `Mention IDs: ${d.ids.join(', ') || 'none'}`;
      });
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Review comment'],
      ['value', 'Please check @alice and @bob before merge.'],
    ]),
);
