import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A06-F03',
  'Side-by-side comparison',
  'Two panes with the same data-sync scroll together.',
  {
    setup: ({ s, log, button, el }) => {
      const left = el(
        'div',
        Array.from({ length: 40 }, (_, i) => `line ${i + 1}`).join('\n'),
        {
          style: 'white-space:pre;block-size:100%;overflow:auto',
          'data-sync': 'a',
          tabindex: '0',
        },
      );
      const right = el(
        'div',
        Array.from({ length: 40 }, (_, i) => `line ${i + 1}`).join('\n'),
        {
          style: 'white-space:pre;block-size:100%;overflow:auto',
          'data-sync': 'a',
          tabindex: '0',
        },
      );
      s.replaceChildren(left, right);
      button('Scroll the left', async () => {
        left.scrollTop = 120;
        await new Promise((done) => setTimeout(done, 80));
        log(`left ${left.scrollTop}, right ${right.scrollTop}`);
      });
      button('50 / 50', () => {
        s.equalize();
      });
    },
    code: "const left = el('div', Array.from({ length: 40 }, (_, i) => `line ${i + 1}`).join('\\n'), { style: 'white-space:pre;block-size:100%;overflow:auto', 'data-sync': 'a', tabindex: '0' });\nconst right = el('div', Array.from({ length: 40 }, (_, i) => `line ${i + 1}`).join('\\n'), { style: 'white-space:pre;block-size:100%;overflow:auto', 'data-sync': 'a', tabindex: '0' });\ns.replaceChildren(left, right);\nbutton('Scroll the left', async () => { left.scrollTop = 120; await new Promise((done) => setTimeout(done, 80)); log(`left ${left.scrollTop}, right ${right.scrollTop}`); });\nbutton('50 / 50', () => { s.equalize(); });",
  },
);
