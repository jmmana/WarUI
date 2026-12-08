import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F20',
  title: 'Composed responsive toolbar',
  description:
    'Groups, a toggle group and a menu segment composed into one toolbar.',
  expectedBehavior:
    'Each group keeps its own keyboard navigation and follows RTL.',
  markup: `<div role="toolbar" aria-label="Editor" style="display:flex;flex-wrap:wrap;gap:var(--war-space-sm)"><war-button-group label="Format" hide-label mode="multiple"><war-button>Bold</war-button><war-button>Italic</war-button></war-button-group><war-button-group label="Document" hide-label overflow="menu"><war-button>Save</war-button><war-button slot="menu" variant="ghost">Export</war-button></war-button-group></div>`,
  setup(stage, log) {
    stage.addEventListener('war-change', (event) =>
      log(
        `war-change ${String((event as CustomEvent<Record<string, unknown>>).detail['value'])}`,
      ),
    );
  },
});
