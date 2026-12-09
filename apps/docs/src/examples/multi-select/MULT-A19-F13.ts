import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F13',
  'Remove-tag event and locked tags',
  'war-tag-remove fires for removable chips only; the locked chip has no button.',
  [],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
      f.lockedValues = ['Brazil'];
    },
  },
);
