import type { Example } from '../../lib/examples.js';
import {
  fileManagerSources,
  renderFileManager,
} from '../../lib/file-manager-example.js';

const example: Example = {
  featureId: 'FILE-A17-F03',
  title: 'Read-only',
  description: 'A browser of files that offers no command that changes them.',
  expectedBehavior: 'Only opening, downloading, sorting and searching remain.',
  element: 'war-file-manager',
  status: 'stable',
  controls: [
    { type: 'checkbox', name: 'readOnly', label: 'Read only', default: true },
  ],
  sources: fileManagerSources(' read-only', 'manager.items = items;'),
  async render(target, values) {
    await renderFileManager(target, {
      readOnly: values['readOnly'] as boolean,
    });
  },
};

export default example;
