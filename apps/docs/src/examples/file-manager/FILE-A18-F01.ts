import type { Example } from '../../lib/examples.js';
import {
  fileManagerSources,
  renderFileManager,
} from '../../lib/file-manager-example.js';

const example: Example = {
  featureId: 'FILE-A18-F01',
  title: 'Long folders',
  description:
    'Folders of thousands of items draw only the rows in view, in the list and in the grid.',
  expectedBehavior:
    'Scroll or press End: the items appear as they come into view and selection still covers all 5,000.',
  element: 'war-file-manager',
  status: 'stable',
  controls: [],
  sources: fileManagerSources('', 'manager.items = items;'),
  async render(target) {
    const items = Array.from({ length: 5000 }, (_, index) => ({
      id: `scan-${index}`,
      name: `Scan ${String(index + 1).padStart(4, '0')}.pdf`,
      size: 90_000 + index,
    }));
    await renderFileManager(target, { items, hideTree: true });
  },
};

export default example;
