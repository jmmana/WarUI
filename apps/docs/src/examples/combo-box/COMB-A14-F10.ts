import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A14-F10',
  'Keyboard Interaction Contract with Scripted Replay',
  'Replay a scripted key sequence and check the resulting value.',
  [],
  {
    actions: [
      [
        'Replay: Down, Down, Enter',
        (box) => {
          const input = box.shadowRoot?.querySelector('input');
          const keys = ['ArrowDown', 'ArrowDown', 'Enter'];
          for (const key of keys)
            input?.dispatchEvent(new KeyboardEvent('keydown', { key }));
          return { keys, value: box.value };
        },
      ],
    ],
  },
);
