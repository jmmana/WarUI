import type { Example } from '../../lib/examples.js';
import {
  createMemoryProvider,
  fileManagerSources,
  renderFileManager,
} from '../../lib/file-manager-example.js';

const example: Example = {
  featureId: 'FILE-A10-F14',
  title: 'Name conflicts',
  description:
    'Uploading, moving or copying a name that exists asks what to do.',
  expectedBehavior:
    'Copy Cover.png and paste it twice in Documents: the second time asks Replace, Keep both or Skip.',
  element: 'war-file-manager',
  status: 'stable',
  controls: [],
  sources: fileManagerSources(
    '',
    'manager.provider = { copy: (items, folderId, { replace, names }) => save(items) };',
  ),
  async render(target) {
    await renderFileManager(target, { provider: createMemoryProvider() });
  },
};

export default example;
