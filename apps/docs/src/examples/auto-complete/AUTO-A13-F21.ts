import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F21',
  'Opt-In Performance Metrics Events',
  'enable-metrics emits war-metrics; getMetricsSnapshot aggregates timings.',
  [
    ['enable-metrics', true],
    ['virtual-scroll', true],
  ],
  {
    actions: [['Snapshot', async (f) => await f.getMetricsSnapshot()]],
    setup: (f) => {
      f.options = bigList;
      f.itemHeight = 32;
      f.listHeight = 240;
    },
  },
);
