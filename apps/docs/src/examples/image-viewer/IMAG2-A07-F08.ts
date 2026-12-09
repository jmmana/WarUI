import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A07-F08',
  'Tooltips and hover content',
  'Notes are focusable and announced, not hover only.',
  {
    setup: async ({ s, log, button }) => {
      s.announceLevel = 'normal';
      s.addEventListener('war-announce', (event) =>
        log((event as CustomEvent<{ message: string }>).detail.message),
      );
      s.addNote({ x: 0.7, y: 0.2, width: 0.15, height: 0.2, text: 'The sun' });
      button('Activate the note', async () => {
        await s.updateComplete;
        s.shadowRoot!.querySelector<HTMLElement>('[part=note]')!.click();
      });
    },
    code: "s.announceLevel = 'normal';\ns.addEventListener('war-announce', (event) => log((event as CustomEvent<{ message: string }>).detail.message));\ns.addNote({ x: 0.7, y: 0.2, width: 0.15, height: 0.2, text: 'The sun' });\nbutton('Activate the note', async () => { await s.updateComplete; s.shadowRoot!.querySelector<HTMLElement>('[part=note]')!.click(); });",
  },
);
