import type { Example } from '../../lib/examples.js';
import {
  fileManagerSources,
  renderFileManager,
} from '../../lib/file-manager-example.js';

const example: Example = {
  featureId: 'FILE-A17-F01',
  title: 'Permissions per item',
  description:
    'An item can refuse actions, and the whole manager can turn them off.',
  expectedBehavior:
    'Budget 2026.xlsx cannot be renamed or deleted: those commands are disabled for it.',
  element: 'war-file-manager',
  status: 'stable',
  controls: [],
  sources: fileManagerSources(
    '',
    'manager.items = items; // item.permissions = { delete: false }',
  ),
  async render(target) {
    await renderFileManager(target, { permissions: { copy: false } });
  },
};

export default example;
