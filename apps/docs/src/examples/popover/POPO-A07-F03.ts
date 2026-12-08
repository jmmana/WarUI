import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A07-F03',
  'Focus management',
  'The tracker shows where focus lands after each action.',
  {
    attributes: [
      ['auto-focus', true],
      ['closable', true],
      ['heading', 'Account'],
    ],
    setup: ({ pop, log }) => {
      pop.addEventListener('focusin', (event) => {
        const node = event.composedPath()[0] as HTMLElement;
        log(
          `focus: ${node.getAttribute('aria-label') ?? node.textContent?.trim()}`,
        );
      });
    },
    code: "pop.addEventListener('focusin', (event) => {\n  const node = event.composedPath()[0] as HTMLElement;\n  log(`focus: ${node.getAttribute('aria-label') ?? node.textContent?.trim()}`);\n});",
  },
);
