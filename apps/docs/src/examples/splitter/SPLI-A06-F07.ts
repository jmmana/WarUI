import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A06-F07',
  'Presentation and notes layout',
  'The slide sits over the speaker notes, and one preset hides the notes.',
  {
    attributes: [['orientation', 'vertical']],
    setup: ({ s, button, el }) => {
      s.replaceChildren(
        el('h3', 'Slide 1: Results', { 'data-size': '75%' }),
        el('div', 'Speaker notes: mention the trend.', {
          'data-title': 'Notes',
        }),
      );
      s.presets = [
        { name: 'present', sizes: ['100%', '0px'] },
        { name: 'rehearse', sizes: ['60%', '40%'] },
      ];
      for (const preset of s.presets)
        button(preset.name, () => {
          s.applyPreset(preset.name);
        });
    },
    code: "s.replaceChildren(el('h3', 'Slide 1: Results', { 'data-size': '75%' }), el('div', 'Speaker notes: mention the trend.', { 'data-title': 'Notes' }));\ns.presets = [{ name: 'present', sizes: ['100%', '0px'] }, { name: 'rehearse', sizes: ['60%', '40%'] }];\nfor (const preset of s.presets) button(preset.name, () => { s.applyPreset(preset.name); });",
  },
);
