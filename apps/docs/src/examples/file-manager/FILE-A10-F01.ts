import type { Example } from '../../lib/examples.js';
import {
  createMemoryProvider,
  fileManagerSources,
  renderFileManager,
} from '../../lib/file-manager-example.js';

const example: Example = {
  featureId: 'FILE-A10-F01',
  title: 'Create, rename, move, copy and delete',
  description: 'Every change is a cancelable event and then a provider method.',
  expectedBehavior:
    'New folder types the name in place; F2 renames; Delete asks first; Move to opens a folder picker.',
  element: 'war-file-manager',
  status: 'stable',
  controls: [],
  sources: fileManagerSources('', 'manager.provider = provider;'),
  async render(target) {
    await renderFileManager(target, { provider: createMemoryProvider() });
  },
};

export default example;
