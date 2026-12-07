import {
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A03-F02',
    title: 'Mentions and tags',
    description:
      'Opens an accessible combobox suggestion list after trigger characters like @ or # and inserts tokens with structured host data.',
    expectedBehavior:
      'Typing @ or # opens matching suggestions; Arrow keys and Enter insert the token and emit its payload.',
    controls: [
      {
        name: 'text',
        label: 'Comment text',
        type: 'text',
        default: 'Looping in @',
      },
    ],
    render(target, { text }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Team comment'],
        ['triggers', '@,#'],
        ['value', String(text)],
        ['hint', 'Type @ to mention a teammate or # to add a topic tag.'],
      ]) as HTMLElement & {
        mentions: unknown[];
        getMentionTokens: () => { id: string; text: string }[];
      };
      el.mentions = [
        {
          id: 'u-ada',
          label: 'Ada Lovelace',
          value: 'ada',
          description: 'Platform lead',
          trigger: '@',
          data: { team: 'core' },
        },
        {
          id: 'u-alan',
          label: 'Alan Turing',
          value: 'alan',
          description: 'Security',
          trigger: '@',
          data: { team: 'sec' },
        },
        {
          id: 't-a11y',
          label: 'accessibility',
          description: 'WCAG 2.2 AA',
          trigger: '#',
        },
        {
          id: 't-release',
          label: 'release',
          description: 'Release milestone',
          trigger: '#',
        },
      ];
      const status = readout(doc, 'Inserted tokens: none');
      el.addEventListener('war-text-area-mention-select', (event) => {
        const detail = (event as CustomEvent<{ insertedText: string; data?: unknown }>)
          .detail;
        status.textContent = `Inserted ${detail.insertedText} · data: ${JSON.stringify(detail.data)}`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Team comment'],
      ['triggers', '@,#'],
      ['hint', 'Type @ or # to open suggestions.'],
    ]),
);
