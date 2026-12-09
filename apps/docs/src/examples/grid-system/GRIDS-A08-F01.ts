import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A08-F01',
  'Plain JavaScript usage',
  'Works as a standard custom element with properties, attributes, events and methods, loaded from a script or module without a build step, and supports several instances on a page.',
  {
    setup: async (demo) => {
      const { log, button, make } = demo;
      button('Create with plain JavaScript', () => {
        const extra = make();
        extra.label = 'Created in code';
        extra.addEventListener('war-error', (e) =>
          log('error ' + (e as CustomEvent).detail.message),
        );
        log(`<${extra.localName}> created, label "${extra.label}"`);
      });
    },
    code: "button('Create with plain JavaScript', () => {\n  const extra = make();\n  extra.label = 'Created in code';\n  extra.addEventListener('war-error', (e) => log('error ' + (e as CustomEvent).detail.message));\n  log(`<${extra.localName}> created, label \"${extra.label}\"`);\n});",
  },
);
