import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A07-F06',
  'Numbering systems and digits',
  'The digits change while the amount property stays a plain number.',
  {
    name: 'numbering-system',
    label: 'Digit system',
    type: 'select',
    default: 'arab',
    options: [
      { value: 'latn', label: 'Latin' },
      { value: 'arab', label: 'Arabic-Indic' },
      { value: 'deva', label: 'Devanagari' },
      { value: 'beng', label: 'Bengali' },
    ],
  },
  {
    amount: '١٢٣٤٫٥',
    'format-locale': 'en',
    'item-position': '2',
    'item-count': '5',
  },
  (panel, value, target) => {
    panel.setAttribute('numbering-system', String(value));
    const out = target.ownerDocument.createElement('output');
    target.append(out);
    void panel.updateComplete.then(() => {
      out.textContent = `amount = ${panel.amount}`;
    });
  },
);
