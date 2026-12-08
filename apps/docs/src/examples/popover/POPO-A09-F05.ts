import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A09-F05',
  'Bidirectional text',
  'Mixed text keeps a stable order when each run is isolated.',
  {
    setup: ({ pop }) => {
      pop.contentHtml =
        '<ul><li><bdi>שלום</bdi>: 3 files</li><li><bdi>Report.pdf</bdi>: 12</li><li><bdi>مرحبا</bdi>: 7</li></ul>';
    },
    code: "pop.contentHtml = '<ul><li><bdi>שלום</bdi>: 3 files</li><li><bdi>Report.pdf</bdi>: 12</li><li><bdi>مرحبا</bdi>: 7</li></ul>';",
  },
);
