import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A02-F05',
  'Placeholder and instructions',
  'A placeholder disappears at the first stroke and can be translated or replaced.',
  {
    attributes: [['placeholder', 'Draw your signature in this box']],
    setup: ({ s, button }) => {
      button('Spanish', () => {
        s.placeholder = '';
        s.locale = 'es';
      });
    },
    code: "button('Spanish', () => { s.placeholder = ''; s.locale = 'es'; });",
  },
);
