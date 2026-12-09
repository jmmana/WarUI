import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A04-F10',
  'Side-by-side handle configuration comparison (`e,s,se` vs. `horizontal` vs. `vertical`)',
  'Demonstrates side-by-side `WarResizableBox` instances configured with different handle sets (`e,s,se`, `e` horizontal, and `s` vertical) so developers can compare resize capabilities at a glance.',
  {
    setup: async (demo) => {
      const { s, log, button, make, stage } = demo;
      const configs: [string, string][] = [
        ['e', 'horizontal'],
        ['s', 'vertical'],
        ['se', 'both'],
        ['all', 'both'],
      ];
      for (const [handles, axis] of configs) {
        const b = make({ width: '180', height: '90', handles, axis });
        b.setAttribute('label', `${handles} / ${axis}`);
      }
      button('Handles of each', () =>
        log(
          [...stage.querySelectorAll('war-resizable-box')]
            .map((b) => (b as typeof s).getHandles().join('+'))
            .join(' | '),
        ),
      );
    },
    code: "const configs: [string, string][] = [['e', 'horizontal'], ['s', 'vertical'], ['se', 'both'], ['all', 'both']];\nfor (const [handles, axis] of configs) { const b = make({ width: '180', height: '90', handles, axis }); b.setAttribute('label', `${handles} / ${axis}`); }\nbutton('Handles of each', () => log([...stage.querySelectorAll('war-resizable-box')].map((b) => (b as typeof s).getHandles().join('+')).join(' | ')));",
  },
);
