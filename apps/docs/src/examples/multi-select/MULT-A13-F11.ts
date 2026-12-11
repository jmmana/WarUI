import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F11',
  'Long-press on a tag for contextual actions',
  'With tag-menu, a right-click or long-press on a tag opens Remove, Move to start, Move to end and Pin.',
  [['tag-menu', '']],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie'];
      f.reorderable = true;
      f.value = ['Alpha', 'Bravo', 'Charlie'];
    },
    actions: [
      [
        'Right-click last tag',
        async (f) => {
          const chips = f.shadowRoot?.querySelectorAll('[part~=chip]');
          chips?.[2]?.dispatchEvent(
            new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
          );
          await f.updateComplete;
          return {
            menu: [
              ...(f.shadowRoot?.querySelectorAll('[part=tag-menu-item]') ?? []),
            ].map((b) => b.textContent?.trim()),
          };
        },
      ],
      [
        'Move to start',
        (f) => ({ ok: f.tagAction('start', 2), value: f.value }),
      ],
      [
        'Pin first',
        (f) => ({ pinned: (f.tagAction('pin', 0), f.pinnedValues) }),
      ],
    ],
  },
);
