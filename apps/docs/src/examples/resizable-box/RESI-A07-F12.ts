import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A07-F12',
  'Global config locale and direction inheritance',
  'A war-ui-config ancestor sets locale, density and reduced-motion defaults; an instance value wins.',
  {
    setup: ({ s, stage, doc, log, button }) => {
      const provider = doc.createElement('war-ui-config');
      provider.setAttribute('locale', 'fr');
      stage.append(provider);
      const own = doc.createElement('war-resizable-box');
      own.locale = 'es';
      provider.append(s, own);
      const report = () =>
        log(`inherits: ${s.locale}, overrides: ${own.locale}`);
      for (const value of ['fr', 'es']) {
        button(`Provider locale: ${value}`, async () => {
          provider.setAttribute('locale', value);
          await s.updateComplete;
          report();
        });
      }
      report();
    },
    code: '<war-ui-config locale="fr">\n  <war-resizable-box></war-resizable-box>\n  <war-resizable-box locale="es"></war-resizable-box>\n</war-ui-config>',
  },
);
