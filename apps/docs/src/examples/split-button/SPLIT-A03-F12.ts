import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A03-F12',
  'Adaptive contrast & light/dark surface legibility across all variants',
  'Every appearance and color uses paired theme tokens; switch the theme to compare.',
  {
    setup: ({ split, stage, another }) => {
      split.remove();
      for (const appearance of ['solid', 'outline', 'soft', 'ghost'])
        for (const color of [
          'primary',
          'neutral',
          'success',
          'warning',
          'danger',
        ])
          another({ appearance, color, label: `${appearance} ${color}` });
      stage.style.background = 'var(--war-color-surface)';
    },
    code: "split.remove();\nfor (const appearance of ['solid', 'outline', 'soft', 'ghost'])\n  for (const color of ['primary', 'neutral', 'success', 'warning', 'danger'])\n    another({ appearance, color, label: `${appearance} ${color}` });\nstage.style.background = 'var(--war-color-surface)';",
  },
);
