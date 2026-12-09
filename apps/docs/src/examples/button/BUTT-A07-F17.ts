import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F17',
  title: 'FAB speed dial',
  description: 'war-fab reveals secondary actions from the actions property.',
  expectedBehavior: 'Escape closes the dial; choosing an action logs it.',
  markup: `<war-button>Page action</war-button>
<war-fab icon="+" active-icon="x" label="Create" menu mode="anchored" position="bottom-end"></war-fab>`,
  setup(stage, log) {
    const fab = stage.querySelector('war-fab') as HTMLElement & {
      actions?: { id: string; label: string }[];
    };
    fab.actions = [
      { id: 'doc', label: 'New document' },
      { id: 'folder', label: 'New folder' },
    ];
    fab.addEventListener('war-action', (event) =>
      log((event as CustomEvent<{ id: string }>).detail.id),
    );
  },
});
