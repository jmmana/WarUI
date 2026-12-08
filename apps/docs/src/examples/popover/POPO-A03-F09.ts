import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A03-F09',
  'Actions and buttons',
  'Actions run, report their id and close unless they ask to stay open.',
  {
    attributes: [['heading', 'Draft']],
    setup: ({ pop }) => {
      pop.actions = [
        { id: 'preview', label: 'Preview', keepOpen: true },
        { id: 'delete', label: 'Delete', severity: 'danger' },
        { id: 'publish', label: 'Publish', severity: 'primary' },
      ];
    },
    code: "pop.actions = [\n  { id: 'preview', label: 'Preview', keepOpen: true },\n  { id: 'delete', label: 'Delete', severity: 'danger' },\n  { id: 'publish', label: 'Publish', severity: 'primary' },\n];",
  },
);
