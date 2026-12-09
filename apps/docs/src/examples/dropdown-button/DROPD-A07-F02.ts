import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A07-F02',
  'Translatable strings',
  'messages replaces the built-in strings.',
  {
    setup: ({ d }) => {
      d.items = [];
      d.messages = {
        popoverEmpty: 'Nada que mostrar',
        splitMore: 'Más opciones',
      };
    },
    code: "d.items = [];\nd.messages = { popoverEmpty: 'Nada que mostrar', splitMore: 'Más opciones' };",
  },
);
