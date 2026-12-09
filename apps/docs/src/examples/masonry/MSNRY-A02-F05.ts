import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F05',
  'Sorting and reordering',
  'Items can be sorted by any comparable key; the visual order updates and the packing algorithm re-runs. Supports both stable and unstable sort modes.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('By title (A to Z)', () => {
        s.sortBy = 'title';
        s.sortDirection = 'asc';
        s.layout();
        log(s.asText().slice(0, 4).join(' | '));
      });
      button('By title (Z to A)', () => {
        s.sortBy = 'title';
        s.sortDirection = 'desc';
        s.layout();
        log(s.asText().slice(0, 4).join(' | '));
      });
      button('By group', () => {
        s.sortBy = 'group';
        s.layout();
        log(s.asText().slice(0, 4).join(' | '));
      });
      button('Source order', () => {
        s.sortBy = '';
        s.layout();
      });
    },
    code: "await s.updateComplete;\nbutton('By title (A to Z)', () => { s.sortBy = 'title'; s.sortDirection = 'asc'; s.layout(); log(s.asText().slice(0, 4).join(' | ')); });\nbutton('By title (Z to A)', () => { s.sortBy = 'title'; s.sortDirection = 'desc'; s.layout(); log(s.asText().slice(0, 4).join(' | ')); });\nbutton('By group', () => { s.sortBy = 'group'; s.layout(); log(s.asText().slice(0, 4).join(' | ')); });\nbutton('Source order', () => { s.sortBy = ''; s.layout(); });",
  },
);
