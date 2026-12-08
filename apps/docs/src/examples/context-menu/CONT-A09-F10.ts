import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A09-F10',
  'Localised search placeholder and empty state',
  'Set both texts.',
  {
    attributes: [
      ['searchable', true],
      ['search-placeholder', 'Buscar…'],
      ['empty-message', 'Sin resultados'],
    ],
  },
);
