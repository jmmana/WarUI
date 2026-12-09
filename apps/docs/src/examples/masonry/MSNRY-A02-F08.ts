import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F08',
  'Item identity and key stability',
  'Each item is identified by a stable key; when the same key reappears after a filter or sort, the component reuses the existing DOM node and its internal state (expanded, focus, etc.).',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [
        { id: 'a', title: 'A', height: 80 },
        { id: 'b', title: 'B', height: 100 },
      ];
      await s.updateComplete;
      const node = () => s.shadowRoot!.querySelector('[data-key=a]');
      const first = node();
      button('Update item a', async () => {
        s.updateItem('a', { title: 'A (changed)' });
        await s.updateComplete;
        log(
          node() === first
            ? 'same DOM node reused for key a'
            : 'node was recreated',
        );
      });
      button('Reverse the array', async () => {
        s.items = [...s.items].reverse();
        await s.updateComplete;
        log(node() === first ? 'key a moved, node kept' : 'node was recreated');
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [{ id: 'a', title: 'A', height: 80 }, { id: 'b', title: 'B', height: 100 }];\nawait s.updateComplete;\nconst node = () => s.shadowRoot!.querySelector('[data-key=a]');\nconst first = node();\nbutton('Update item a', async () => { s.updateItem('a', { title: 'A (changed)' }); await s.updateComplete; log(node() === first ? 'same DOM node reused for key a' : 'node was recreated'); });\nbutton('Reverse the array', async () => { s.items = [...s.items].reverse(); await s.updateComplete; log(node() === first ? 'key a moved, node kept' : 'node was recreated'); });",
  },
);
