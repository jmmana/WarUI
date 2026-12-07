import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A13-F06',
  title: 'Required, read-only and disabled options',
  description: 'States are announced; a read-only select does not open.',
  attributes: [
    ['required', true],
    ['readonly', true],
    ['default-value', 'cherry'],
  ],
});
