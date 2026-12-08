import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A10-F09',
  title: 'Existing upload library adapters',
  expectedBehavior:
    'adaptUploader turns another library upload function into the transport.',
});
