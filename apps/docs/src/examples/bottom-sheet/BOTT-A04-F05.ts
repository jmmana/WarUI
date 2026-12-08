import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A04-F05',
  title: 'Contextual action ordering',
  expected:
    'The primary action takes the end position, disabled ones do nothing and each reports its id.',
  props: {
    actions: [
      { id: 'delete', label: 'Delete', disabled: true },
      { id: 'save', label: 'Save', primary: true },
      { id: 'copy', label: 'Copy' },
    ],
  },
});
