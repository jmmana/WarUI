import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A03-F02',
  'Named layout presets',
  'presets and applyPreset switch between named layouts.',
  {
    setup: ({ s, log, button, el }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.replaceChildren(
        ...['Nav', 'Main', 'Info'].map((name) =>
          el('div', `${name} content`, {
            'data-title': name,
            'data-min': '60px',
            'data-collapsible': '',
          }),
        ),
      );
      s.presets = [
        { name: 'Focus', sizes: ['0px', '1fr', '0px'] },
        { name: 'Review', sizes: ['20%', '50%', '30%'] },
        { name: 'Even', sizes: ['1fr', '1fr', '1fr'] },
      ];
      for (const preset of s.presets)
        button(preset.name, async () => {
          s.applyPreset(preset.name);
          await s.updateComplete;
          sizes();
        });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(...['Nav', 'Main', 'Info'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-min': '60px', 'data-collapsible': '' })));\ns.presets = [{ name: 'Focus', sizes: ['0px', '1fr', '0px'] }, { name: 'Review', sizes: ['20%', '50%', '30%'] }, { name: 'Even', sizes: ['1fr', '1fr', '1fr'] }];\nfor (const preset of s.presets) button(preset.name, async () => { s.applyPreset(preset.name); await s.updateComplete; sizes(); });",
  },
);
