import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A05-F08',
  title: 'Image filters and adjustments',
  expectedBehavior:
    'Brightness, contrast, saturation and grayscale are previewed and applied.',
});
