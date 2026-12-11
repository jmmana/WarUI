import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F14',
  'Input method editor (IME) safety',
  'deferDuringComposition holds layout changes while an IME composition is running.',
  {
    attributes: [['defer-during-composition', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      const input = demo.el('input', '', { 'aria-label': 'Compose here' });
      demo.stage.append(input);
      button('Start composition', () => {
        s.dispatchEvent(
          new CompositionEvent('compositionstart', { bubbles: true }),
        );
        s.layout();
        log('layout held');
      });
      button('End composition', () => {
        s.dispatchEvent(
          new CompositionEvent('compositionend', { bubbles: true }),
        );
        log('layout released');
      });
    },
    code: "await s.updateComplete;\ns.layout();\nconst input = demo.el('input', '', { 'aria-label': 'Compose here' });\ndemo.stage.append(input);\nbutton('Start composition', () => { s.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true })); s.layout(); log('layout held'); });\nbutton('End composition', () => { s.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true })); log('layout released'); });",
  },
);
