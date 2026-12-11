import { selectCellLabel } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F09',
  'Value/Label Mapping and Unknown Values',
  'Compact ids display as labels; unknown ids stay visible.',
  {
    attributes: [['label', 'Value/Label Mapping and Unknown Values']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `selectCellLabel(1, new Map([[1, 'Medellín']])) + ' / ' + selectCellLabel(9, new Map())`,
  },
);
