import type { Example } from '../../lib/examples.js';
import {
  fileManagerSources,
  renderFileManager,
} from '../../lib/file-manager-example.js';

const example: Example = {
  featureId: 'FILE-A01-F01',
  title: 'Tree, path and list',
  description:
    'Folders and files from an array: a folder tree, the path, a sortable list and a status bar.',
  expectedBehavior:
    'Choose a folder in the tree or double click it in the list; click a column header to sort.',
  element: 'war-file-manager',
  status: 'stable',
  controls: [],
  sources: fileManagerSources('', 'manager.items = items;'),
  async render(target) {
    await renderFileManager(target, {});
  },
};

export default example;
