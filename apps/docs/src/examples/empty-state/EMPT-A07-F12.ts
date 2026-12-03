import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A07-F12',
  'Vertical writing',
  'Change writing mode and check that the Japanese heading stays visible.',
  choice('writing-mode', 'Writing mode', 'vertical-rl', [
    'horizontal-tb',
    'vertical-rl',
    'vertical-lr',
  ]),
  {
    lang: 'ja',
    title: '表示する項目がありません',
    description: '条件を変更してください',
    'line-height': '1.75',
  },
);
