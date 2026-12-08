import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A03-F11',
  title: 'Integrity checks and checksums',
  expectedBehavior: 'A checksum is computed and sent.',
});
