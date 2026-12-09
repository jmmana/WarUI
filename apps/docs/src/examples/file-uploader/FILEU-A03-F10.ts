import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A03-F10',
  title: 'Background and service worker uploads',
  expectedBehavior:
    'With a service worker and Background Fetch the upload continues after leaving; otherwise it uploads in the page and says so.',
});
