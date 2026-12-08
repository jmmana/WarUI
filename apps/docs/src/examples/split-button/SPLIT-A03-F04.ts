import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A03-F04',
  'Leading & trailing icons on primary button (slot="prefix", slot="suffix")',
  'Icons go before or after the primary label.',
  {
    setup: ({ split, another, el }) => {
      split.primaryIcon = '✓';
      const slotted = another({ label: 'Slotted' });
      slotted.append(
        el('span', '★', { slot: 'prefix' }),
        el('span', '→', { slot: 'suffix' }),
      );
    },
    code: "split.primaryIcon = '\u2713';\nconst slotted = another({ label: 'Slotted' });\nslotted.append(el('span', '\u2605', { slot: 'prefix' }), el('span', '\u2192', { slot: 'suffix' }));",
  },
);
