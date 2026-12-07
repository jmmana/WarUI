import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A04-F02',
  title: 'Per-file progress',
  expectedBehavior: 'Uploading rows show a progress bar.',
  props: {
    items: [
      { id: '1', name: 'report.pdf', status: 'uploading', progress: 40 },
      { id: '2', name: 'photo.png', status: 'error', error: 'Network error' },
    ],
  },
});
