import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A07-F08',
  'Multi-script CJK & Arabic typography & line-height safety on buttons & menus',
  'CJK and Arabic text keeps its line height in buttons and menu.',
  {
    setup: ({ make }) => {
      for (const [lang, text] of [
        ['ja', '下書きを保存する'],
        ['ar', 'احفظ المسودة الآن'],
        ['zh', '保存草稿'],
        ['ko', '초안 저장'],
      ] as const) {
        const node = make({ label: text, lang });
        node.items = [{ id: 'a', label: text }];
      }
    },
    code: "for (const [lang, text] of [['ja', '下書きを保存する'], ['ar', 'احفظ المسودة الآن'], ['zh', '保存草稿'], ['ko', '초안 저장']] as const) {\n  const node = make({ label: text, lang });\n  node.items = [{ id: 'a', label: text }];\n}",
  },
);
