import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F13',
  title: 'Short label and CJK tolerance',
  description: 'min-width keeps very short labels comfortable.',
  expectedBehavior: 'Short CJK buttons keep their width.',
  markup: `<war-button min-width="96" lang="ja">保存</war-button> <war-button min-width="96" lang="zh">好</war-button>`,
});
