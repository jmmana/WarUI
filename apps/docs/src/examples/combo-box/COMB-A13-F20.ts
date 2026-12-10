import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { coexistencePanel } from '../../lib/combo-tools.js';

export default warComboBoxExample(
  'COMB-A13-F20',
  'Multi-Version Coexistence and Micro-Frontend Isolation',
  'Two builds register under their own tag names with their own id namespaces; the inspector lists the registry and shows a name conflict being refused.',
  [],
  { panel: (doc) => coexistencePanel(doc) },
);
