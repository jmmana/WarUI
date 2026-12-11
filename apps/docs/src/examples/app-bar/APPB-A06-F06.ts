import { warAppBarExample } from '../../lib/app-bar-example.js';
import serverMarkup from './app-bar-ssr.html?raw';

export default warAppBarExample(
  'APPB-A06-F06',
  'Declarative Shadow DOM server markup',
  'Inspect actual server HTML beside the client header; compare height before and after a delayed client update.',
  {
    setup: ({ bar, button, stage, el, log }) => {
      bar.brandTitle = 'Acme';
      bar.showSearch = true;
      const source = el('pre', serverMarkup);
      stage.append(source);
      for (const surface of ['solid', 'transparent', 'glass'] as const)
        button(surface, () => {
          bar.surface = surface;
        });
      button('Simulate Slow Client Hydration (2s)', () => {
        const before = bar.getBoundingClientRect().height;
        log('Client delay simulation; server markup shown alongside.');
        setTimeout(() => {
          if (!bar.isConnected) return;
          bar.onScroll();
          void bar.updateComplete.then(() =>
            log(`Height: ${before} → ${bar.getBoundingClientRect().height}px`),
          );
        }, 2000);
      });
    },
    code: "const markup = await renderToString({ brandTitle: 'Acme', items, showSearch: true });",
  },
);
