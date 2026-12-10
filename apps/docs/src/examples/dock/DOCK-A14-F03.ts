import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A14-F03',
  'Splitter separator semantics',
  'Dividers are separators with an orientation and the value of the first panel.',
  {
    setup: ({ s, log, button }) => {
      button('Read first divider', () => {
        const divider = s.shadowRoot?.querySelector('[role=separator]');
        log(
          `${divider?.getAttribute('aria-orientation')} ${divider?.getAttribute('aria-valuenow')}`,
        );
      });
    },
    code: "button('Read first divider', () => {\n  const divider = s.shadowRoot?.querySelector('[role=separator]');\n  log(`${divider?.getAttribute('aria-orientation')} ${divider?.getAttribute('aria-valuenow')}`);\n});",
  },
);
