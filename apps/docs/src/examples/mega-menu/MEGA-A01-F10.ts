import { warMegaMenuExample, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A01-F10',
  'Empty and loading panels',
  'Shows a skeleton or message while panel content loads or when nothing is available, without layout jump, and retries on failure. States are customisable.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.items = [
        {
          id: 'slow',
          label: 'Slow panel',
          load: () =>
            wait(700).then(() => ({
              sections: [
                {
                  heading: 'Loaded',
                  links: [{ label: 'Arrived', href: '/a' }],
                },
              ],
            })),
        },
        {
          id: 'empty',
          label: 'Empty panel',
          sections: [],
          footer: [{ label: 'Only a footer', href: '/f' }],
        },
        {
          id: 'broken',
          label: 'Broken panel',
          load: () => Promise.reject(new Error('offline')),
        },
      ];
      button('Open slow', async () => {
        s.open('slow');
        await s.updateComplete;
        log(
          'loading: ' + Boolean(s.shadowRoot!.querySelector('[role=status]')),
        );
        await wait(900);
        log(
          'loaded: ' + s.shadowRoot!.querySelector('.panel .link')?.textContent,
        );
      });
      button('Open empty', () => {
        s.open('empty');
      });
      button('Open broken', async () => {
        s.open('broken');
        await wait(50);
        await s.updateComplete;
        log('error: ' + Boolean(s.shadowRoot!.querySelector('[role=alert]')));
      });
    },
    code: "s.items = [\n  { id: 'slow', label: 'Slow panel', load: () => wait(700).then(() => ({ sections: [{ heading: 'Loaded', links: [{ label: 'Arrived', href: '/a' }] }] })) },\n  { id: 'empty', label: 'Empty panel', sections: [], footer: [{ label: 'Only a footer', href: '/f' }] },\n  { id: 'broken', label: 'Broken panel', load: () => Promise.reject(new Error('offline')) },\n];\nbutton('Open slow', async () => { s.open('slow'); await s.updateComplete; log('loading: ' + Boolean(s.shadowRoot!.querySelector('[role=status]'))); await wait(900); log('loaded: ' + s.shadowRoot!.querySelector('.panel .link')?.textContent); });\nbutton('Open empty', () => { s.open('empty'); });\nbutton('Open broken', async () => { s.open('broken'); await wait(50); await s.updateComplete; log('error: ' + Boolean(s.shadowRoot!.querySelector('[role=alert]'))); });",
  },
);
