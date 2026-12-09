import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A06-F11',
  'Data persistence and drafts',
  'The draft is saved and restored after a reload, until it expires.',
  {
    attributes: [
      ['label', 'Draft comment'],
      ['persist-key', 'docs-demo'],
    ],
    setup: ({ g, log, button, group }) => {
      g.expires = 24 * 60 * 60 * 1000;
      button('Simulate reload', () => {
        const next = group({
          label: 'Restored copy',
          'persist-key': 'docs-demo',
        });
        next.updateComplete.then(() => log(`restored "${next.value}"`));
      });
    },
    code: "g.expires = 24 * 60 * 60 * 1000;\nbutton('Simulate reload', () => { const next = group({ label: 'Restored copy', 'persist-key': 'docs-demo' }); next.updateComplete.then(() => log(`restored \"${next.value}\"`)); });",
  },
);
