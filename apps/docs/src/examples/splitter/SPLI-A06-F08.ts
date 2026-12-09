import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A06-F08',
  'Form with live preview',
  'Typing on one side updates the preview on the other.',
  {
    setup: ({ s, log, button, el }) => {
      const input = el('textarea', '', {
        'aria-label': 'Title',
        style: 'inline-size:100%',
        'data-title': 'Edit',
      }) as HTMLTextAreaElement;
      const preview = el('h3', 'Preview', { 'data-title': 'Preview' });
      input.addEventListener('input', () => {
        preview.textContent = input.value || 'Preview';
      });
      s.replaceChildren(input, preview);
      button('Type', () => {
        input.value = 'Spring sale';
        input.dispatchEvent(new Event('input'));
        log(preview.textContent);
      });
    },
    code: "const input = el('textarea', '', { 'aria-label': 'Title', style: 'inline-size:100%', 'data-title': 'Edit' }) as HTMLTextAreaElement;\nconst preview = el('h3', 'Preview', { 'data-title': 'Preview' });\ninput.addEventListener('input', () => { preview.textContent = input.value || 'Preview'; });\ns.replaceChildren(input, preview);\nbutton('Type', () => { input.value = 'Spring sale'; input.dispatchEvent(new Event('input')); log(preview.textContent); });",
  },
);
