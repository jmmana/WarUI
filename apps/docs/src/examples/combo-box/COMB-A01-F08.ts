import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F08',
  'Controlled input text separate from value',
  'The application owns the text through inputText: it upper-cases what is typed while the committed value stays separate.',
  [],
  {
    setup: (box) => {
      box.inputText = '';
      box.addEventListener('war-input', (event) => {
        box.inputText = (
          event as CustomEvent<{ text: string }>
        ).detail.text.toUpperCase();
      });
    },
  },
);
