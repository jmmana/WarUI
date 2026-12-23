import type { Example } from '../../lib/examples.js';
import {
  addMapButtons,
  mindMapSources,
  renderMindMap,
} from '../../lib/mind-map-example.js';

const example: Example = {
  featureId: 'MIND-A02-F20',
  title: 'SVG and PNG images',
  description: 'exportImage() returns a picture of the visible topics.',
  expectedBehavior:
    'Each button downloads the map as an image with the colours of the current theme.',
  element: 'war-mind-map',
  status: 'stable',
  controls: [],
  sources: mindMapSources(
    '',
    "map.value = topics;\n  const picture = await map.exportImage('png');",
  ),
  async render(target, values) {
    const { map } = await renderMindMap(target);
    const download = async (format: 'svg' | 'png') => {
      const link = target.ownerDocument.createElement('a');
      link.href = URL.createObjectURL(await map.exportImage(format));
      link.download = `mind-map.${format}`;
      link.click();
      URL.revokeObjectURL(link.href);
    };
    addMapButtons(map, [
      ['SVG', () => download('svg')],
      ['PNG', () => download('png')],
    ]);
  },
};

export default example;
