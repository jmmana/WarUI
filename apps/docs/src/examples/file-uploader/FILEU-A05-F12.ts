import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A05-F12',
  title: 'Web worker processing',
  expectedBehavior:
    'Images are processed in a worker while the page keeps responding.',
});
