import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A10-F10',
  title: 'Portals and micro-frontends',
  expectedBehavior:
    'The element keeps its upload when moved into another shadow root.',
});
