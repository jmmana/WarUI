import { warAppBarExample } from '../../lib/app-bar-example.js';
import markup from './app-bar-ssr.html?raw';
export default warAppBarExample(
  'APPB-A10-F09',
  'Deferred hydration contract',
  'Inspect DSD in an isolated frame before JavaScript. The client preview simulates the same two-second delay.',
  {
    setup: ({ bar, button, stage, el, log }) => {
      const preview = el('iframe', '', {
        title: 'Server-only app bar',
      }) as HTMLIFrameElement;
      preview.srcdoc = markup;
      stage.append(preview, el('pre', markup));
      for (const surface of ['solid', 'transparent', 'glass'] as const)
        button(surface, () => {
          bar.surface = surface;
        });
      button('Simulate Slow Client Hydration (2s)', () => {
        const header = bar.shadowRoot?.querySelector('header');
        setTimeout(() => {
          if (!bar.isConnected) return;
          void bar
            .hydrate({ showSearch: true })
            .then(() =>
              log(
                `Client preview retains header: ${header === bar.shadowRoot?.querySelector('header')}. Server frame remains JS-free.`,
              ),
            );
        }, 2000);
      });
    },
    code: `// First client import, before any other Lit/WarUI import:
import '@warlockcode/warui/components/app-bar/war-app-bar-hydrate';
await document.querySelector('war-app-bar').hydrate(serverProperties);`,
  },
);
