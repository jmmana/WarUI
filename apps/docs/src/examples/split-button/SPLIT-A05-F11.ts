import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A05-F11',
  'Tab key exit from an open menu without focus trap',
  'Tab leaves an open menu; focus is not trapped.',
  {
    setup: ({ d, stage, button, el }) => {
      button('Open with keyboard, then Tab', () => d.show('keyboard'));
      stage.append(el('button', 'Next control', { type: 'button' }));
    },
    code: "button('Open with keyboard, then Tab', () => d.show('keyboard'));\nstage.append(el('button', 'Next control', { type: 'button' }));",
  },
);
