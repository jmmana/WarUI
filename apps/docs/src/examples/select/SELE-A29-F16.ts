import { limitSelectOptions } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F16',
  'Size and Depth Limits Against Resource Exhaustion',
  'Option count, tree depth and label length are clamped.',
  {
    attributes: [
      ['label', 'Size and Depth Limits Against Resource Exhaustion'],
    ],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `JSON.stringify(limitSelectOptions([{ label: 'abcdefghij' }], { maxOptions: 100, maxDepth: 4, maxLabel: 5 }))`,
  },
);
