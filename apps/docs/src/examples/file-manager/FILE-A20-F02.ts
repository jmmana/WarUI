import type { Example } from '../../lib/examples.js';
import {
  fileManagerSources,
  renderFileManager,
} from '../../lib/file-manager-example.js';

const example: Example = {
  featureId: 'FILE-A20-F02',
  title: 'Spanish and right to left',
  description:
    'Texts, sizes and dates follow the language; the layout mirrors with the direction.',
  expectedBehavior:
    'With dir="rtl" the tree is on the right and arrow keys follow the reading order.',
  element: 'war-file-manager',
  status: 'stable',
  controls: [],
  sources: fileManagerSources(' lang="es" dir="rtl"', 'manager.items = items;'),
  async render(target) {
    await import('@warlockcode/warui/locales/es');
    const manager = await renderFileManager(target, {});
    manager.lang = 'es';
    manager.dir = 'rtl';
  },
};

export default example;
