import type { Example } from '../../lib/examples.js';
import {
  createMemoryProvider,
  fileManagerSources,
  renderFileManager,
} from '../../lib/file-manager-example.js';

const example: Example = {
  featureId: 'FILE-A12-F01',
  title: 'Upload with progress and limits',
  description:
    'Upload with the button or by dropping files, with a type and size limit.',
  expectedBehavior:
    'Only PDF, images and video up to 20 MB are sent; each upload shows its progress and can be canceled or retried.',
  element: 'war-file-manager',
  status: 'stable',
  controls: [],
  sources: fileManagerSources(
    ' accept=".pdf,image/*,video/*" max-size="20000000"',
    'manager.provider = { upload: (file, folderId, { signal, onProgress }) => send(file) };',
  ),
  async render(target) {
    await renderFileManager(target, {
      provider: createMemoryProvider(),
      accept: '.pdf,image/*,video/*',
      maxSize: 20_000_000,
    });
  },
};

export default example;
