import { bundleSizeExample } from '../../lib/bundle-size-example.js';

const example = bundleSizeExample({
  featureId: 'GRIDS-A08-F11',
  title: 'Load only the grid modules you use',
  description:
    'Real esbuild measurements compare eager and lazy imports, mounting helpers and the optional test driver. The load button imports the registration entry on demand. For CDN usage, serve the ESM bundle built from this entry and import it from your CDN URL; bare npm specifiers need bundling or an import map.',
  component: 'grid-system',
  tag: 'war-grid-system',
});
export default {
  ...example,
  async render(
    target: HTMLElement,
    values: Record<string, string | number | boolean>,
  ) {
    await example.render(target, values);
    const grid = target.querySelector('war-grid-system');
    if (grid) {
      for (const text of ['Revenue', 'Orders', 'Stock']) {
        const cell = target.ownerDocument.createElement('div');
        cell.textContent = text;
        cell.setAttribute('role', 'listitem');
        grid.append(cell);
      }
    }
  },
};
