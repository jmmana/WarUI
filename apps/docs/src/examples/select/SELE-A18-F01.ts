import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F01',
  'Localizable built-in strings',
  'Every built-in text can be replaced.',
  {
    attributes: [
      ['multiple', true],
      ['searchable', true],
      ['select-all', true],
    ],
    options: plain,
    props: {
      messages: {
        search: 'Buscar',
        empty: 'Sin resultados',
        selectAll: 'Seleccionar todo',
        remove: 'Quitar {label}',
      },
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
