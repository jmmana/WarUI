import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F14',
  'Token versioning and migration',
  'migrateTokens renames tokens of older versions and lists the ones it does not know.',
  {
    attributes: [],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Migrate v1 tokens', () => {
        const r = s.migrateTokens({
          '--msnry-bg': 'Canvas',
          '--msnry-radius': '12px',
          '--other': '1',
        });
        log(JSON.stringify(r));
      });
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Migrate v1 tokens', () => { const r = s.migrateTokens({ '--msnry-bg': 'Canvas', '--msnry-radius': '12px', '--other': '1' }); log(JSON.stringify(r)); });",
  },
);
