import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A06-F02',
  'Code editor with console',
  'A vertical splitter holds the editor over a console that collapses.',
  {
    attributes: [
      ['orientation', 'vertical'],
      ['collapse-buttons', true],
    ],
    setup: ({ s, log, button, el }) => {
      s.orientation = 'vertical';
      const editor = el('textarea', '1 + 2', {
        'aria-label': 'Code',
        'data-size': '70%',
        style: 'inline-size:100%;block-size:100%',
      }) as HTMLTextAreaElement;
      const output = el('pre', '', {
        'data-title': 'Console',
        'data-collapsible': '',
      });
      s.replaceChildren(editor, output);
      button('Run', () => {
        const sum = editor.value.split('+').reduce((a, b) => a + Number(b), 0);
        output.textContent += `> ${sum}\n`;
        log(sum);
      });
      button('Toggle console', () => {
        s.toggle(1);
      });
    },
    code: "s.orientation = 'vertical';\nconst editor = el('textarea', '1 + 2', { 'aria-label': 'Code', 'data-size': '70%', style: 'inline-size:100%;block-size:100%' }) as HTMLTextAreaElement;\nconst output = el('pre', '', { 'data-title': 'Console', 'data-collapsible': '' });\ns.replaceChildren(editor, output);\nbutton('Run', () => { const sum = editor.value.split('+').reduce((a, b) => a + Number(b), 0); output.textContent += `> ${sum}\\n`; log(sum); });\nbutton('Toggle console', () => { s.toggle(1); });",
  },
);
