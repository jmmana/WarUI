import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A07-F12',
  'Descriptions of change over time',
  'describeChanges() says which preset was replaced by which.',
  {
    setup: ({ s, log, button }) => {
      s.presets = [
        { name: 'Editing', sizes: ['20%', '80%'] },
        { name: 'Browsing', sizes: ['50%', '50%'] },
      ];
      for (const preset of s.presets)
        button(preset.name, () => {
          s.applyPreset(preset.name);
          log(s.describeChanges());
        });
    },
    code: "s.presets = [{ name: 'Editing', sizes: ['20%', '80%'] }, { name: 'Browsing', sizes: ['50%', '50%'] }];\nfor (const preset of s.presets) button(preset.name, () => { s.applyPreset(preset.name); log(s.describeChanges()); });",
  },
);
