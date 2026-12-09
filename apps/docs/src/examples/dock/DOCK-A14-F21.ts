import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A14-F21',
  'Minimum target size',
  'Tabs, close buttons and tools are at least as high as the density target size.',
  {
    setup: ({ s, log, button }) => {
      button('Measure close button', () => {
        const close = s.shadowRoot
          ?.querySelector('.tab-close')
          ?.getBoundingClientRect();
        log(
          `${Math.round(close?.width ?? 0)} x ${Math.round(close?.height ?? 0)} px`,
        );
      });
    },
    code: "button('Measure close button', () => {\n  const close = s.shadowRoot?.querySelector('.tab-close')?.getBoundingClientRect();\n  log(`${Math.round(close?.width ?? 0)} x ${Math.round(close?.height ?? 0)} px`);\n});",
  },
);
