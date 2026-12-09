import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A06-F11',
  'Spreadsheet-like frozen panes',
  'A frozen column pane and the data pane scroll vertically together.',
  {
    setup: ({ s, log, button, el }) => {
      const names = el(
        'div',
        Array.from({ length: 50 }, (_, i) => `Row ${i + 1}`).join('\n'),
        {
          style: 'white-space:pre;block-size:100%;overflow:hidden',
          'data-sync': 'rows',
          'data-size': '90px',
        },
      );
      const data = el(
        'div',
        Array.from({ length: 50 }, (_, i) =>
          Array.from({ length: 12 }, (_, j) => (i + 1) * (j + 1)).join('\t'),
        ).join('\n'),
        {
          style: 'white-space:pre;block-size:100%;overflow:auto',
          'data-sync': 'rows',
          tabindex: '0',
        },
      );
      s.replaceChildren(names, data);
      button('Scroll the data', async () => {
        data.scrollTop = 200;
        await new Promise((done) => setTimeout(done, 80));
        log(`frozen column follows: ${names.scrollTop}`);
      });
    },
    code: "const names = el('div', Array.from({ length: 50 }, (_, i) => `Row ${i + 1}`).join('\\n'), { style: 'white-space:pre;block-size:100%;overflow:hidden', 'data-sync': 'rows', 'data-size': '90px' });\nconst data = el('div', Array.from({ length: 50 }, (_, i) => Array.from({ length: 12 }, (_, j) => (i + 1) * (j + 1)).join('\\t')).join('\\n'), { style: 'white-space:pre;block-size:100%;overflow:auto', 'data-sync': 'rows', tabindex: '0' });\ns.replaceChildren(names, data);\nbutton('Scroll the data', async () => { data.scrollTop = 200; await new Promise((done) => setTimeout(done, 80)); log(`frozen column follows: ${names.scrollTop}`); });",
  },
);
