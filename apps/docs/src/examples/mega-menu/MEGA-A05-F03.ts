import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A05-F03',
  'Badges, counters and live status',
  'Shows numbers, dots and status on items that update live, such as unread counts and new items, with limits and a maximum display. Updates are announced politely.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-announce', (e) =>
        log(
          'announced: ' +
            (e as CustomEvent<{ message: string }>).detail.message,
        ),
      );
      let n = 0;
      button('Add a notification', async () => {
        n++;
        s.updateBadge('docs', n);
        await s.updateComplete;
        log(
          'badge on Docs: ' +
            s.shadowRoot!.querySelector('[data-id=docs] .badge')?.textContent,
        );
      });
      button('Clear', async () => {
        n = 0;
        s.updateBadge('docs', undefined);
        await s.updateComplete;
        log(
          'badge: ' +
            Boolean(s.shadowRoot!.querySelector('[data-id=docs] .badge')),
        );
      });
    },
    code: "s.addEventListener('war-announce', (e) => log('announced: ' + (e as CustomEvent<{ message: string }>).detail.message));\nlet n = 0;\nbutton('Add a notification', async () => { n++; s.updateBadge('docs', n); await s.updateComplete; log('badge on Docs: ' + s.shadowRoot!.querySelector('[data-id=docs] .badge')?.textContent); });\nbutton('Clear', async () => { n = 0; s.updateBadge('docs', undefined); await s.updateComplete; log('badge: ' + Boolean(s.shadowRoot!.querySelector('[data-id=docs] .badge'))); });",
  },
);
