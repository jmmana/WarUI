import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F19',
  title: 'No-JavaScript progressive fallback',
  description:
    'Server HTML works without scripts and is adopted when they load.',
  expectedBehavior:
    'The static markup is readable and has a dismiss form. Hydrating moves it into the toaster without duplicates.',

  code: "const html = renderToastHtml([{ id: 'saved', message: 'Saved', type: 'success', dismissAction: '/dismiss' }]);",
  run({ button, log, region, toasterId }) {
    button('Render and hydrate', async () => {
      const { renderToastHtml, hydrateServerToasts } =
        await import('@warlockcode/warui');
      const host = region.ownerDocument.createElement('div');
      region.after(host);
      host.innerHTML = renderToastHtml([
        {
          id: 'saved',
          message: 'Saved',
          type: 'success',
          dismissAction: '/dismiss',
        },
        { id: 'oops', message: 'Could not sync', type: 'error' },
      ]);
      log(
        `static nodes: ${host.querySelectorAll('[data-war-toast-ssr]').length}`,
      );
      log(`adopted: ${hydrateServerToasts(host, toasterId)}`);
      host.innerHTML = renderToastHtml([{ id: 'saved', message: 'Saved' }]);
      log(
        `second hydrate adopts: ${hydrateServerToasts(host, toasterId)} (no duplicate)`,
      );
      host.remove();
    });
  },
});
