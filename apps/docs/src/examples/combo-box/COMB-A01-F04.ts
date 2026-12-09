import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F04',
  'Value, label and key accessors',
  'Labels, values, descriptions and disabled state come from accessor functions over nested objects; Cyd cannot be picked.',
  [['label', 'Owner']],
  {
    options: [
      { code: 'ar', person: { name: 'Ana Ruiz' }, team: 'Design', off: false },
      { code: 'bo', person: { name: 'Bo Chen' }, team: 'Platform', off: false },
      { code: 'cy', person: { name: 'Cyd Park' }, team: 'On leave', off: true },
    ],
    setup: (box) => {
      box.textAccessor = (i) => (i as { person: { name: string } }).person.name;
      box.valueAccessor = (i) => (i as { code: string }).code;
      box.descriptionAccessor = (i) => (i as { team: string }).team;
      box.disabledAccessor = (i) => (i as { off: boolean }).off;
    },
  },
);
