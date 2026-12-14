import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A06-F08',
  'Global WarUIConfig defaults provider',
  'A war-ui-config element sets density, position and scroll behaviour for every app bar inside; an instance value wins.',
  {
    setup: ({ bar, stage, doc, log, button }) => {
      const provider = doc.createElement('war-ui-config');
      provider.setAttribute('density', 'compact');
      provider.setAttribute('elevate-on-scroll', '');
      stage.append(provider);
      const second = doc.createElement('war-app-bar');
      second.density = 'spacious';
      second.brandTitle = 'Own density';
      bar.brandTitle = 'Provider defaults';
      provider.append(bar, second);
      const report = () =>
        log(
          `first: ${bar.density}, second: ${second.density}, elevate: ${String(bar.elevateOnScroll)}`,
        );
      for (const density of ['compact', 'comfortable', 'spacious']) {
        button(`Provider density: ${density}`, async () => {
          provider.setAttribute('density', density);
          await bar.updateComplete;
          report();
        });
      }
      report();
    },
    code: '<war-ui-config density="compact" elevate-on-scroll>\n  <war-app-bar></war-app-bar>\n  <war-app-bar density="spacious"></war-app-bar>\n</war-ui-config>',
  },
);
