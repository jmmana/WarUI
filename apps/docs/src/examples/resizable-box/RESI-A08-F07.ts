import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A08-F07',
  'Global configuration provider inheritance',
  'A war-ui-config ancestor sets theme, density and reduced-motion defaults; an instance value wins.',
  {
    setup: ({ s, stage, doc, log, button }) => {
      const provider = doc.createElement('war-ui-config');
      provider.setAttribute('theme', 'dark');
      stage.append(provider);
      const own = doc.createElement('war-resizable-box');
      own.theme = 'light';
      provider.append(s, own);
      const report = () => log(`inherits: ${s.theme}, overrides: ${own.theme}`);
      for (const value of ['dark', 'light']) {
        button(`Provider theme: ${value}`, async () => {
          provider.setAttribute('theme', value);
          await s.updateComplete;
          report();
        });
      }
      report();
    },
    code: '<war-ui-config theme="dark">\n  <war-resizable-box></war-resizable-box>\n  <war-resizable-box theme="light"></war-resizable-box>\n</war-ui-config>',
  },
);
