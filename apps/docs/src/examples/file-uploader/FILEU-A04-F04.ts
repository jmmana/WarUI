import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A04-F04',
  title: 'Remove, retry and clear actions',
  expectedBehavior: 'Retry a failed row, remove one row or clear the list.',
  props: {
    items: [
      { id: '1', name: 'report.pdf', status: 'uploading', progress: 40 },
      { id: '2', name: 'photo.png', status: 'error', error: 'Network error' },
    ],
  },
});
