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
    featureId: 'TEXTA-A05-F11',
    title: 'Per-field history of values',
    description:
      'Opt-in local history of recent values keyed by field name, with an accessible menu to reuse or clear earlier entries.',
    expectedBehavior:
      'Opening Recent values lists previous replies for this field; selecting an item inserts it and Clear history removes stored entries.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Quick reply'],
        ['name', 'docs-quick-reply'],
        ['placeholder', 'Type and blur to record history…'],
      ]) as HTMLElement & {
        recentValues: boolean | readonly string[];
        openRecentValuesMenu?: () => void;
      };
      el.recentValues = [
        'Thanks for reaching out — looking into this now.',
        'Resolved in the latest release; please refresh and retry.',
      ];
      const status = readout(doc, 'Open Recent values in the toolbar to reuse text.');
      el.addEventListener('war-text-area-recent-select', (e) => {
        const d = (e as CustomEvent<{ value: string }>).detail;
        status.textContent = `Inserted: "${d.value}"`;
      });
      const bar = actions(doc, [
        {
          label: 'Open recent menu',
          onClick: () => el.openRecentValuesMenu?.(),
        },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Quick reply'],
      ['name', 'docs-quick-reply'],
      ['recent-values', true],
    ]),
);
