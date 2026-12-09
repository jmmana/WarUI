import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A05-F10',
  'Link behaviour and routing',
  'Works with plain links, client-side routers and framework links, with options for new tabs, external markers and prefetching, so navigation feels native. Modifier keys act like on normal links.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-navigate', (e) =>
        log(
          'war-navigate ' +
            JSON.stringify((e as CustomEvent<object>).detail) +
            ' prevented=' +
            e.defaultPrevented,
        ),
      );
      button('Click an internal link', async () => {
        s.open('docs');
        await s.updateComplete;
        (
          s.shadowRoot!.querySelector('[data-link=Guides]') as HTMLElement
        ).click();
      });
      button('Read the external link', async () => {
        s.open('docs');
        await s.updateComplete;
        const a = s.shadowRoot!.querySelector('[data-link=Status]')!;
        log(`target=${a.getAttribute('target')} rel=${a.getAttribute('rel')}`);
      });
    },
    code: "s.addEventListener('war-navigate', (e) => log('war-navigate ' + JSON.stringify((e as CustomEvent<object>).detail) + ' prevented=' + e.defaultPrevented));\nbutton('Click an internal link', async () => { s.open('docs'); await s.updateComplete; (s.shadowRoot!.querySelector('[data-link=Guides]') as HTMLElement).click(); });\nbutton('Read the external link', async () => { s.open('docs'); await s.updateComplete; const a = s.shadowRoot!.querySelector('[data-link=Status]')!; log(`target=${a.getAttribute('target')} rel=${a.getAttribute('rel')}`); });",
  },
);
