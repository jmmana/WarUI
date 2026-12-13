import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F13',
  'Print-specific theme tokens',
  'printTokens replace tokens while the page prints and restore them afterwards.',
  {
    attributes: [],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      s.printTokens = { 'item-shadow': 'none', 'item-padding': '0.25rem' };
      button('Simulate print', () => {
        window.dispatchEvent(new Event('beforeprint'));
        log(s.inspectTokens()['--war-masonry-item-padding']);
      });
      button('End print', () => {
        window.dispatchEvent(new Event('afterprint'));
        log(s.inspectTokens()['--war-masonry-item-padding']);
      });
    },
    code: "await s.updateComplete;\ns.layout();\ns.printTokens = { 'item-shadow': 'none', 'item-padding': '0.25rem' };\nbutton('Simulate print', () => { window.dispatchEvent(new Event('beforeprint')); log(s.inspectTokens()['--war-masonry-item-padding']); });\nbutton('End print', () => { window.dispatchEvent(new Event('afterprint')); log(s.inspectTokens()['--war-masonry-item-padding']); });",
  },
);
