import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A11-F18',
  title: 'Scoped and nested theme contexts',
  expected:
    'Each instance themes independently with no :root mutation. regionTokens scope header and footer. mountOverlay carries the instance theme into portaled overlays.',
  controls: [choice('mode', 'mode', 'dark', ['light', 'dark'])],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.theme = {
      mode: values.mode as 'dark',
      regionTokens: {
        header: { 'header-bg': 'var(--war-color-surface-subtle)' },
      },
    };
    element.data = Array.from({ length: 5 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    button('Mount overlay', () => {
      const overlay = element.mountOverlay(document.createElement('div'));
      log(overlay.getAttribute('data-war-theme') ?? 'none');
      overlay.remove();
    });
  },
});
