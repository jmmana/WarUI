import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A09-F04',
  'Memory and cleanup',
  'destroy() removes the element and its observers.',
  {
    setup: ({ d, log, button }) => {
      d.observeMutations = true;
      button('destroy()', () => {
        const before = d.diagnostics().measures;
        d.destroy();
        (d.container as HTMLElement).dispatchEvent(new Event('scroll'));
        setTimeout(
          () =>
            log(
              `connected: ${d.isConnected}, measurements after removal: ${d.diagnostics().measures - before}`,
            ),
          200,
        );
      });
    },
    code: "d.observeMutations = true;\nbutton('destroy()', () => { const before = d.diagnostics().measures; d.destroy(); (d.container as HTMLElement).dispatchEvent(new Event('scroll')); setTimeout(() => log(`connected: ${d.isConnected}, measurements after removal: ${d.diagnostics().measures - before}`), 200); });",
  },
);
