import {
  warResizableBoxExample,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A06-F10',
  'Print & high-DPI visual fidelity',
  'Handles and the size badge are hidden under the print media query.',
  {
    setup: async (demo) => {
      const { s, log, button, doc } = demo;
      await s.updateComplete;
      button('Check print media', () => {
        const view = doc.defaultView!;
        log(
          `print media now: ${view.matchMedia('print').matches}; handles hidden by @media print, box keeps ${size(s)}`,
        );
      });
    },
    code: "await s.updateComplete;\nbutton('Check print media', () => {\n  const view = doc.defaultView!;\n  log(`print media now: ${view.matchMedia('print').matches}; handles hidden by @media print, box keeps ${size(s)}`);\n});",
  },
);
