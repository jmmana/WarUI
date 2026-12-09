import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A07-F08',
  'Tooltips and hover content',
  'Markers are focusable and announced, not hover only.',
  {
    setup: async ({ s, log, button }) => {
      s.addEventListener('war-announce', (event) =>
        log((event as CustomEvent<{ message: string }>).detail.message),
      );
      s.addNote({ x: 77, y: 22, text: 'Sun becomes moon' });
      button('Activate the marker', async () => {
        await s.updateComplete;
        s.shadowRoot!.querySelector<HTMLElement>('[part=pin]')!.click();
      });
    },
    code: "s.addEventListener('war-announce', (event) => log((event as CustomEvent<{ message: string }>).detail.message));\ns.addNote({ x: 77, y: 22, text: 'Sun becomes moon' });\nbutton('Activate the marker', async () => { await s.updateComplete; s.shadowRoot!.querySelector<HTMLElement>('[part=pin]')!.click(); });",
  },
);
