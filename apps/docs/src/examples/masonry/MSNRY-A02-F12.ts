import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F12',
  'Content projection and custom item templates',
  'Supports both light-DOM children and a template/render function so that each item can be fully customised while still participating in packing.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.renderItem = (item) => `${item.title} (#${item.id}): ${item.body}`;
      s.items = [
        { id: 1, title: 'Template', body: 'Rendered by renderItem' },
        {
          id: 2,
          title: 'Second',
          body: 'Custom markup per item, with a longer description that wraps to a few lines.',
        },
      ];
      log('renderItem draws every data item');
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.renderItem = (item) => `${item.title} (#${item.id}): ${item.body}`;\ns.items = [{ id: 1, title: 'Template', body: 'Rendered by renderItem' }, { id: 2, title: 'Second', body: 'Custom markup per item, with a longer description that wraps to a few lines.' }];\nlog('renderItem draws every data item');",
  },
);
