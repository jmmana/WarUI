import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A05-F11',
  title: 'Reflow and zoom',
  description: 'Content wraps and scrolls at 200% zoom and 320px width.',
  expectedBehavior: 'Zoom the page and open.',
  attributes: [
    ['button-order', 'stacked'],
    [
      'callout',
      'Long_file_names_wrap_and_the_body_scrolls_when_there_is_no_room.',
    ],
  ],
});
