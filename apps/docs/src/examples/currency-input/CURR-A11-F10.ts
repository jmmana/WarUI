import { createReferenceFields, currencyReferenceStates } from '@warlockcode/warui';
import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A11-F10',
  'Visual and accessibility regression tests',
  'referenceStates lists every size, status and tool combination; the gallery shows them for the chosen theme and direction so screenshot and axe checks can cover them.',
  {
    fields: [],
    controls: [
      {
        name: 'theme',
        label: 'Theme',
        type: 'select',
        default: 'light',
        options: ['light', 'dark'].map((v) => ({ value: v, label: v })),
      },
      {
        name: 'direction',
        label: 'Direction',
        type: 'select',
        default: 'ltr',
        options: ['ltr', 'rtl'].map((v) => ({ value: v, label: v })),
      },
    ],
    setup: (_, box, { values, report }) => {
      box.setAttribute('data-war-theme', String(values['theme'] ?? 'light'));
      box.setAttribute('dir', String(values['direction'] ?? 'ltr'));
      box.style.gridTemplateColumns = 'repeat(auto-fill, minmax(14rem, 1fr))';
      box.style.maxWidth = '60rem';
      box.append(...createReferenceFields(box.ownerDocument));
      report(`${currencyReferenceStates.length} reference states`);
    },
    check: { expect: '13 reference states' },
  },
);
