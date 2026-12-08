import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A05-F11',
  title: 'Metadata reading and removal',
  expectedBehavior: 'EXIF is read and then removed without re-encoding.',
});
