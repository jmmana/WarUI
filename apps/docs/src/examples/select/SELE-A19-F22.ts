import { selectSheetAccessibility } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F22',
  'Mobile screen reader support in picker modes',
  'Dialog tree with initial focus and a selection announcement.',
  {
    attributes: [['label', 'Mobile screen reader support in picker modes']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectSheetAccessibility({
          label: 'Pick',
          options: ['a', 'b'],
          selected: 'b',
          initialFocus: 'selected',
        }),
      ),
  },
);
