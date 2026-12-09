import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F09',
  'Drag-and-drop accessibility',
  'Keyboard and screen-reader alternatives for reordering items, including grab/drop announcements and a non-pointer way to move items.',
  {
    attributes: [
      ['reorderable', ''],
      ['show-keymap', ''],
    ],
    setup: async (demo) => {
      const { s, log } = demo;
      await s.updateComplete;
      s.layout();
      (s.children[0] as HTMLElement).focus();
      log(
        'Space picks the focused card up, arrows move it, Space drops it, Escape cancels.',
      );
      s.addEventListener('war-announce', (e) =>
        log('announced: ' + (e as CustomEvent).detail.message),
      );
    },
    code: "await s.updateComplete;\ns.layout();\n(s.children[0] as HTMLElement).focus();\nlog('Space picks the focused card up, arrows move it, Space drops it, Escape cancels.');\ns.addEventListener('war-announce', (e) => log('announced: ' + (e as CustomEvent).detail.message));",
  },
);
