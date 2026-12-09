import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { applyDataPagerTheme } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A06-F11',
    title: 'Scoped theming and inheritance',
    description: 'A region theme applies to the pagers inside it only.',
    expectedBehavior: 'Each pager follows its region.',
    controls: [
      choice('left', 'Left region', 'light', ['light', 'dark']),
      choice('right', 'Right region', 'dark', ['dark', 'light']),
    ],
    render(target, values) {
      for (const theme of [String(values.left), String(values.right)]) {
        const region = target.ownerDocument.createElement('div');
        applyDataPagerTheme(region, theme);
        region.style.background = 'Canvas';
        region.style.color = 'CanvasText';
        region.style.padding = '8px';
        target.append(region);
        dataPager(region, [['total', '95']]);
      }
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
