import { selectVisualGallery } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F16',
  'Visual regression baseline gallery',
  'Every size, theme and state in a stable grid.',
  {
    attributes: [['label', 'Visual regression baseline gallery']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const g = selectVisualGallery();
        return `${g.length} cells, first ${g[0]?.id}, last ${g.at(-1)?.id}`;
      })(),
  },
);
