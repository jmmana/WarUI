import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A05-F01',
  title: 'Image thumbnails',
  expectedBehavior:
    'Image rows show a thumbnail whose object URL is freed on removal.',
});
