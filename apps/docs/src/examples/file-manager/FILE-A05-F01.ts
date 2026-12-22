import type { Example } from '../../lib/examples.js';
import {
  createMemoryProvider,
  fileManagerSources,
  renderFileManager,
} from '../../lib/file-manager-example.js';

const example: Example = {
  featureId: 'FILE-A05-F01',
  title: 'Data from a provider',
  description:
    'Folders are read one by one from a provider; the application keeps the server calls.',
  expectedBehavior:
    'Each folder is listed when it opens, with a loading text and a Retry button when it fails.',
  element: 'war-file-manager',
  status: 'stable',
  controls: [],
  sources: fileManagerSources(
    '',
    'manager.provider = { list: (folderId) => fetchFolder(folderId) };',
  ),
  async render(target) {
    await renderFileManager(target, { provider: createMemoryProvider() });
  },
};

export default example;
