import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A03-F12',
  'Copy and share content actions',
  'Copy puts the text on the clipboard; Share uses the system sheet when there is one.',
  {
    attributes: [['content', 'Invoice INV-2043']],
    setup: ({ pop, log }) => {
      pop.actions = [
        {
          id: 'copy-text',
          label: 'Copy',
          keepOpen: true,
          run: async () => log(`copied: ${await pop.copy()}`),
        },
        {
          id: 'share-text',
          label: 'Share',
          keepOpen: true,
          run: async () => log(await pop.share()),
        },
      ];
    },
    code: "pop.actions = [\n  { id: 'copy-text', label: 'Copy', keepOpen: true, run: async () => log(`copied: ${await pop.copy()}`) },\n  { id: 'share-text', label: 'Share', keepOpen: true, run: async () => log(await pop.share()) },\n];",
  },
);
