import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A01-F02',
  title: 'Drag and drop zone',
  expectedBehavior: 'Dropping files on the zone adds them.',
  props: { multiple: true },
});
