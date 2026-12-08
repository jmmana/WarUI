import { parsePageJump } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo } from './_demo/page-demo.js';

const source =
  "const { pager, demo, update } = mountPageDemo(target, { paging: { paginationPageSize: 20 } });\nconst box = demo.input('Go to page', { type: 'text', inputmode: 'numeric' }, () => {});\nconst result = demo.output('Jump result', 'Type a page number');\ndemo.button('Go', () => {\n  const index = parsePageJump(box.value, pager.getPageCount());\n  if (index === undefined) result.textContent = 'Enter a whole number';\n  else {\n    pager.goToPage(index);\n    result.textContent = `Page ${index + 1}`;\n    update();\n  }\n});";

export default {
  featureId: 'GRID-A19-F03',
  title: 'Page jump input',
  description:
    'Provides a numeric input in the pager so users can go directly to a page number. The input validates the value and clamps it to the valid range, so large datasets can be navigated without many repeated clicks.',
  expectedBehavior:
    'Typing a page number and pressing Go shows that page; large numbers clamp to the last page and text is refused.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'parsePageJump',
      description: 'Clamped zero-based index, or undefined for invalid text.',
    },
    { kind: 'Method', name: 'goToPage', description: 'Shows a page.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const { pager, demo, update } = mountPageDemo(target, {
      paging: { paginationPageSize: 20 },
    });
    const box = demo.input(
      'Go to page',
      { type: 'text', inputmode: 'numeric' },
      () => {},
    );
    const result = demo.output('Jump result', 'Type a page number');
    demo.button('Go', () => {
      const index = parsePageJump(box.value, pager.getPageCount());
      if (index === undefined) result.textContent = 'Enter a whole number';
      else {
        pager.goToPage(index);
        result.textContent = `Page ${index + 1}`;
        update();
      }
    });
  },
} satisfies Example;
