import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A05-F06',
  title: 'Client-side image resize',
  expectedBehavior: 'Images are resized on the device before they are sent.',
});
