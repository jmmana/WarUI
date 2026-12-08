import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A05-F09',
  'Service and global registry',
  'Open a popover by name from anywhere; it is created on first use.',
  {
    attributes: [['trigger', 'manual']],
    setup: ({ pop, anchor, log }) => {
      anchor.textContent = 'openByName';
      anchor.addEventListener('click', () => {
        const type =
          pop.constructor as typeof import('@warlockcode/warui').WarPopover;
        type.registerPopover('shortcuts', {
          content: 'Press ? for shortcuts',
          closable: true,
        });
        log(
          `opened ${type.openByName('shortcuts', anchor)?.name ?? 'nothing'}`,
        );
      });
    },
    code: "anchor.textContent = 'openByName';\nanchor.addEventListener('click', () => {\n  const type = pop.constructor as typeof import('@warlockcode/warui').WarPopover;\n  type.registerPopover('shortcuts', { content: 'Press ? for shortcuts', closable: true });\n  log(`opened ${type.openByName('shortcuts', anchor)?.name ?? 'nothing'}`);\n});",
  },
);
