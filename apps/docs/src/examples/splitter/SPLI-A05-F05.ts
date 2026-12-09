import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A05-F05',
  'Preserve content state on hide',
  'Collapsed and closed panes stay in the document, so typed text survives.',
  {
    setup: ({ s, log, button, el }) => {
      const note = el('input', '', {
        'aria-label': 'Note',
        'data-title': 'Note',
        'data-collapsible': '',
      }) as HTMLInputElement;
      s.firstElementChild!.replaceWith(note);
      button('Type', () => {
        note.value = 'keep me';
      });
      button('Collapse', () => {
        s.collapse(0);
      });
      button('Close', () => {
        s.close(0);
      });
      button('Bring back', async () => {
        s.reopen(0);
        s.expand(0);
        await s.updateComplete;
        log(`value "${note.value}"`);
      });
    },
    code: "const note = el('input', '', { 'aria-label': 'Note', 'data-title': 'Note', 'data-collapsible': '' }) as HTMLInputElement;\ns.firstElementChild!.replaceWith(note);\nbutton('Type', () => { note.value = 'keep me'; });\nbutton('Collapse', () => { s.collapse(0); });\nbutton('Close', () => { s.close(0); });\nbutton('Bring back', async () => { s.reopen(0); s.expand(0); await s.updateComplete; log(`value \"${note.value}\"`); });",
  },
);
