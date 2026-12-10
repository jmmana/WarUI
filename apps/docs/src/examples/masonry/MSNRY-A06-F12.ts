import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F12',
  'Semantic versus component tokens',
  'tokenMap points component tokens at semantic ones so a theme only has to set the semantic layer.',
  {
    attributes: [],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      s.tokenMap = { 'item-bg': 'war-surface', 'item-border': 'war-border' };
      await s.updateComplete;
      log(JSON.stringify(s.exportMasonryTokens('json')));
    },
    code: "await s.updateComplete;\ns.layout();\ns.tokenMap = { 'item-bg': 'war-surface', 'item-border': 'war-border' };\nawait s.updateComplete;\nlog(JSON.stringify(s.exportMasonryTokens('json')));",
  },
);
