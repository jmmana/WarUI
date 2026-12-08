import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A10-F08',
  'Typed API and events',
  'Every event detail is a typed object, shown here as received.',
  {
    setup: ({ pop, log }) => {
      pop.addEventListener('war-open-change', (event) => {
        const { open, reason } = (
          event as CustomEvent<{ open: boolean; reason: string }>
        ).detail;
        log(
          `WarPopoverOpenChangeDetail open: ${typeof open}, reason: "${reason}"`,
        );
      });
    },
    code: 'pop.addEventListener(\'war-open-change\', (event) => {\n  const { open, reason } = (event as CustomEvent<{ open: boolean; reason: string }>).detail;\n  log(`WarPopoverOpenChangeDetail open: ${typeof open}, reason: "${reason}"`);\n});',
  },
);
