import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A07-F04',
  title: 'Progress semantics',
  expectedBehavior: 'Each progress bar is named after its file.',
  props: {
    items: [
      { id: '1', name: 'report.pdf', status: 'uploading', progress: 40 },
      { id: '2', name: 'photo.png', status: 'error', error: 'Network error' },
    ],
  },
});
