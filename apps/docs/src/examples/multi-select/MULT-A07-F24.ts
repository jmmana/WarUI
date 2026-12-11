import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F24',
  'Localization and announcements for bulk outcomes',
  'bulkTemplates provide plural-aware, number-formatted messages.',
  [],
  {
    setup: (f) => {
      f.toolbar = true;
      f.locale = 'de';
      f.bulkTemplates = { one: '{n} Eintrag', other: '{n} Einträge' };
      f.value = ['Austria', 'Brazil'];
    },
    actions: [['Summary', (f) => ({ text: f.selectionSummary })]],
  },
);
