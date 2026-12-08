import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A06-F07',
  'File and document search',
  'File search with the folder as detail.',
  [
    ['label', 'Search'],
    [
      'suggestions',
      'report.pdf|Files|/Docs; roadmap.md|Files|/Plans; report-old.pdf|Files|/Archive',
    ],
    ['value', 'rep'],
  ],
);
