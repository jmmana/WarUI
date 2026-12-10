import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A29-F13',
  title: 'Tolerant handling of malformed options',
  description:
    'null, numbers, empty objects and arrays in the list do not break the control.',
  options: [
    null,
    undefined,
    42,
    {},
    [],
    { label: 'Valid option', value: 'ok' },
  ],
});
