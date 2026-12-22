import type { Example } from '../../lib/examples.js';
import {
  fileManagerSources,
  renderFileManager,
} from '../../lib/file-manager-example.js';

const example: Example = {
  featureId: 'FILE-A16-F07',
  title: 'Details pane',
  description:
    'A side pane with the preview and data of the selected item, and a slot for the application.',
  expectedBehavior:
    'Select a file: its name, type, size and date show, with the content of the details slot under them.',
  element: 'war-file-manager',
  status: 'stable',
  controls: [],
  sources: fileManagerSources(' details', 'manager.details = true;'),
  async render(target) {
    const manager = await renderFileManager(target, {
      details: true,
      selectedIds: ['photo'],
    });
    const note = target.ownerDocument.createElement('p');
    note.slot = 'details';
    note.textContent = 'Shared with the accounting team.';
    manager.append(note);
  },
};

export default example;
