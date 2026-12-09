import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F11',
  'Localised messages',
  'The required message is in Spanish.',
  {
    attributes: [['required', true]],
    props: { messages: { required: 'Elige una opción.' } },
    form: true,
  },
);
