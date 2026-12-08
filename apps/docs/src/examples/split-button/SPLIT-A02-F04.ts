import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A02-F04',
  'Checkable (checkbox) & mutually exclusive (radio) menu items',
  'Checkbox entries toggle; radio entries are exclusive.',
  {
    setup: ({ split }) => {
      split.items = [
        { id: 'notify', label: 'Notify team', type: 'checkbox', checked: true },
        { id: 'sep', label: '', type: 'separator' },
        {
          id: 'draft',
          label: 'As draft',
          type: 'radio',
          radioGroup: 'state',
          checked: true,
          keepOpen: true,
        },
        {
          id: 'live',
          label: 'As published',
          type: 'radio',
          radioGroup: 'state',
          keepOpen: true,
        },
      ];
    },
    code: "split.items = [\n  { id: 'notify', label: 'Notify team', type: 'checkbox', checked: true },\n  { id: 'sep', label: '', type: 'separator' },\n  { id: 'draft', label: 'As draft', type: 'radio', radioGroup: 'state', checked: true, keepOpen: true },\n  { id: 'live', label: 'As published', type: 'radio', radioGroup: 'state', keepOpen: true },\n];",
  },
);
