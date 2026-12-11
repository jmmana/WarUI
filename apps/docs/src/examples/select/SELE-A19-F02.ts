import { selectDensityForPointer } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F02',
  'Pointer-Type Adaptive Density',
  'Coarse pointers get comfortable density; an override wins.',
  {
    attributes: [['label', 'Pointer-Type Adaptive Density']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `coarse: ${selectDensityForPointer(true)}, fine: ${selectDensityForPointer(false)}, override: ${selectDensityForPointer(true, 'compact')}`,
  },
);
