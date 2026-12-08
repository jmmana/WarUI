import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A02-F03',
  'Nested submenus with hover & keyboard drill-in (ArrowRight / ArrowLeft)',
  'Submenus open on hover or ArrowRight and close with ArrowLeft.',
  {
    setup: ({ split, button }) => {
      split.items = [
        {
          id: 'export',
          label: 'Export as',
          children: [
            { id: 'pdf', label: 'PDF' },
            { id: 'csv', label: 'CSV' },
          ],
        },
        { id: 'share', label: 'Share' },
      ];
      button(
        'Submenu on the start side',
        () =>
          (split.submenuPlacement =
            split.submenuPlacement === 'start' ? 'end' : 'start'),
      );
    },
    code: "split.items = [\n  { id: 'export', label: 'Export as', children: [{ id: 'pdf', label: 'PDF' }, { id: 'csv', label: 'CSV' }] },\n  { id: 'share', label: 'Share' },\n];\nbutton('Submenu on the start side', () => (split.submenuPlacement = split.submenuPlacement === 'start' ? 'end' : 'start'));",
  },
);
