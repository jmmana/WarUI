import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A04-F01',
  title: 'File list and item states',
  expectedBehavior: 'Each row shows the file name and its state.',
  props: {
    items: [
      { id: '1', name: 'report.pdf', status: 'uploading', progress: 40 },
      { id: '2', name: 'photo.png', status: 'error', error: 'Network error' },
    ],
  },
});
