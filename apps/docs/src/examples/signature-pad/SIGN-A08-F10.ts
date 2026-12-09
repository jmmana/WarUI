import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A08-F10',
  'Custom templates and slots',
  'A slot replaces built-in text with your own markup.',
  {
    setup: ({ s, el }) => {
      s.append(el('em', 'Your mark goes here', { slot: 'placeholder' }));
    },
    code: "s.append(el('em', 'Your mark goes here', { slot: 'placeholder' }));",
  },
);
