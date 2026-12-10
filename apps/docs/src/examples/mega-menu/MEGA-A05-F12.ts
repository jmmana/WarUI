import { warMegaMenuExample, sample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A05-F12',
  'Real-time updates and versioning',
  'Updates menu data live and keeps the open panel stable while items change, with a version and a rollback to the last good definition when new data is invalid. Changes can animate.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-menu-update', (e) =>
        log(
          'war-menu-update ' +
            JSON.stringify((e as CustomEvent<object>).detail),
        ),
      );
      s.addEventListener('war-announce', (e) =>
        log(
          'announced: ' +
            (e as CustomEvent<{ message: string }>).detail.message,
        ),
      );
      button('Push version 2 with a new item', () => {
        s.setItems([...sample(), { id: 'blog', label: 'Blog', href: '/blog' }]);
        log('version ' + s.version);
      });
      button('Push version 3 with fewer items', () => {
        s.setItems(sample().slice(0, 3));
        log('version ' + s.version + ', ' + s.model.length + ' items');
      });
    },
    code: "s.addEventListener('war-menu-update', (e) => log('war-menu-update ' + JSON.stringify((e as CustomEvent<object>).detail)));\ns.addEventListener('war-announce', (e) => log('announced: ' + (e as CustomEvent<{ message: string }>).detail.message));\nbutton('Push version 2 with a new item', () => { s.setItems([...sample(), { id: 'blog', label: 'Blog', href: '/blog' }]); log('version ' + s.version); });\nbutton('Push version 3 with fewer items', () => { s.setItems(sample().slice(0, 3)); log('version ' + s.version + ', ' + s.model.length + ' items'); });",
  },
);
