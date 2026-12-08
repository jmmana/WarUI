import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A10-F07',
  'Server-side rendering and hydration',
  'Server links work without scripts and upgrade to a viewer.',
  {
    setup: async ({ s, stage, log, button, el }) => {
      const { renderWarLightboxSsr } = await import('@warlockcode/warui');
      const markup = renderWarLightboxSsr(s.items.slice(0, 2));
      log(markup.slice(0, 80));
      const server = el('div');
      server.innerHTML = markup;
      stage.append(server);
      button('Open the hydrated one', () => {
        const viewer = server.querySelector('war-lightbox')!;
        viewer.mode = 'dock';
        log(`${viewer.items.length} items`);
        viewer.open(0);
      });
    },
    code: "const { renderWarLightboxSsr } = await import('@warlockcode/warui');\nconst markup = renderWarLightboxSsr(s.items.slice(0, 2));\nlog(markup.slice(0, 80));\nconst server = el('div');\nserver.innerHTML = markup;\nstage.append(server);\nbutton('Open the hydrated one', () => { const viewer = server.querySelector('war-lightbox')!; viewer.mode = 'dock'; log(`${viewer.items.length} items`); viewer.open(0); });",
  },
);
