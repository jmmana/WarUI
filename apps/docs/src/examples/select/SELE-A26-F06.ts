import { selectCreateController, selectPartProps } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F06',
  'Tag sub-parts for multi-select',
  'TagList, Tag and TagRemove are keyboard reachable.',
  {
    attributes: [['label', 'Tag sub-parts for multi-select']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateController({ items: ['a'] });
        return JSON.stringify(
          ['TagList', 'Tag', 'TagRemove'].map((p) =>
            selectPartProps(p as 'Tag', c),
          ),
        );
      })(),
  },
);
