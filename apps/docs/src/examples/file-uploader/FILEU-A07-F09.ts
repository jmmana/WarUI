import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A07-F09',
  title: 'Viewer and editor dialogs',
  expectedBehavior:
    'Dialogs are named modals; Escape closes and focus returns to the button.',
});
