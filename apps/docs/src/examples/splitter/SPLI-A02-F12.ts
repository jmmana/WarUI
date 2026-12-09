import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A02-F12',
  'Drag handles with grip icons',
  'grip draws dots or lines, and grip-text any short glyph.',
  {
    setup: ({ s, log, button }) => {
      for (const grip of ['dots', 'lines', 'none'] as const)
        button(grip, () => {
          s.gripText = '';
          s.grip = grip;
          log(`grip ${grip}`);
        });
      button('Glyph', () => {
        s.grip = 'dots';
        s.gripText = '⋮';
      });
    },
    code: "for (const grip of ['dots', 'lines', 'none'] as const) button(grip, () => { s.gripText = ''; s.grip = grip; log(`grip ${grip}`); });\nbutton('Glyph', () => { s.grip = 'dots'; s.gripText = '⋮'; });",
  },
);
