import type { Example } from '../../lib/examples.js';
import {
  fileManagerSources,
  renderFileManager,
} from '../../lib/file-manager-example.js';

const example: Example = {
  featureId: 'FILE-A02-F02',
  title: 'Grid view with thumbnails',
  description:
    'Tiles that use the thumbnail address the application gives, or an icon by type.',
  expectedBehavior:
    'Arrow keys move in two directions; the two buttons at the end of the toolbar change the view.',
  element: 'war-file-manager',
  status: 'stable',
  controls: [],
  sources: fileManagerSources(' view="grid"', 'manager.items = items;'),
  async render(target) {
    await renderFileManager(target, { view: 'grid' });
  },
};

export default example;
