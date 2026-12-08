import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A02-F03',
'Page title, subtitle and status',
'A truncating title with a heading level.',
{ attributes: [['page-title', 'A very long report name that will truncate'], ['page-subtitle', 'Draft'], ['heading-level', '2'], ['save-status', 'saved']] },
);
