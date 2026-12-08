import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A02-F02',
  title: 'Initial snap selection',
  expected:
    'The sheet opens at the chosen id; an unknown id falls back to the first detent.',
  props: { snapPoints: 'peek:130px,half:50%,full:90%' },
  controls: [
    {
      type: 'select',
      name: 'defaultSnapPoint',
      label: 'Initial',
      default: 'half',
      options: [
        { value: 'half', label: 'half' },
        { value: 'full', label: 'full' },
        { value: 'nope', label: 'unknown id' },
      ],
    },
  ],
});
