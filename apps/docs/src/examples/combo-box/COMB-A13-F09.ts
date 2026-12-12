import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { idInspector } from '../../lib/combo-tools.js';
import { check } from '../../lib/element-example.js';
import type { Control } from '../../lib/examples.js';

const text = (name: string, label: string, value = ''): Control => ({
  name,
  label,
  type: 'text',
  default: value,
});

export default warComboBoxExample(
  'COMB-A13-F09',
  'Stable, Deterministic ID Generation',
  'Listbox and option ids are generated deterministically, are unique across instances, and can come from an id, an idPrefix or the option key.',
  [],
  {
    controls: [
      text('prefix', 'idPrefix', 'shop'),
      text('explicit', 'Explicit id on box 2'),
      check('byKey', 'getOptionId from the option key'),
    ],
    setup: (box, values) => {
      box.dataset.prefix = String(values.prefix ?? '');
      box.dataset.explicit = String(values.explicit ?? '');
      box.dataset.byKey = values.byKey === true ? 'yes' : '';
    },
    panel: (doc, box) =>
      idInspector(doc, box, {
        prefix: box.dataset.prefix ?? '',
        explicit: box.dataset.explicit ?? '',
        byKey: box.dataset.byKey === 'yes',
      }),
  },
);
