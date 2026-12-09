import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F10',
  'Editable combobox',
  'The search field is a combobox with list autocomplete.',
  { attributes: [['searchable', true]], options: cities },
);
