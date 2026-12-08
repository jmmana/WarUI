import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A13-F05',
  title: 'Error state',
  description: 'The error sets aria-invalid and aria-errormessage.',
  attributes: [['error', 'Choose a fruit to continue.']],
});
