import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A11-F10',
  title: 'Deterministic behaviour and fake time',
  expectedBehavior: 'Injected ids and clock give the same rows every run.',
});
