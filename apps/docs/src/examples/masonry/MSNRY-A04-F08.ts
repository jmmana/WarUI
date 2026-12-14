import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F08',
  'Custom animation presets',
  'preset picks a registered motion preset; registerMasonryPreset adds your own.',
  {
    attributes: [
      ['animated', ''],
      ['preset', 'gentle'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      for (const name of ['gentle', 'snappy', 'playful', 'none'])
        button(name, () => {
          s.preset = name;
          s.columns = s.columns === 3 ? 2 : 3;
          s.layout();
          log(`preset ${name}`);
        });
    },
    code: "await s.updateComplete;\ns.layout();\nfor (const name of ['gentle', 'snappy', 'playful', 'none'])\n  button(name, () => { s.preset = name; s.columns = s.columns === 3 ? 2 : 3; s.layout(); log(`preset ${name}`); });",
  },
);
