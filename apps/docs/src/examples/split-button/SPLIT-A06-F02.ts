import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A06-F02',
  'Automatic light & dark theme synchronization',
  'A themed ancestor switches the control and menu between light and dark.',
  {
    setup: ({ d, stage, button, el }) => {
      const box = el('div', '', {
        style:
          'padding:1rem;background:var(--war-color-surface);color:var(--war-color-on-surface)',
      });
      stage.append(box);
      box.append(d);
      d.appearance = 'outline';
      for (const theme of ['light', 'dark'] as const)
        button(theme, () => {
          box.dataset.warTheme = theme;
        });
      button('auto', () => {
        delete box.dataset.warTheme;
      });
    },
    code: "const box = el('div', '', { style: 'padding:1rem;background:var(--war-color-surface);color:var(--war-color-on-surface)' });\nstage.append(box);\nbox.append(d);\nd.appearance = 'outline';\nfor (const theme of ['light', 'dark'] as const)\n  button(theme, () => { box.dataset.warTheme = theme; });\nbutton('auto', () => { delete box.dataset.warTheme; });",
  },
);
