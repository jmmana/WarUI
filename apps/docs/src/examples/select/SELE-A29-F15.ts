import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A29-F15',
  title: 'Hostile keys do not pollute prototypes',
  description: 'An option whose value is "__proto__" is an ordinary option.',
  options: [
    JSON.parse('{"value":"__proto__","label":"proto option"}'),
    'toString',
    'constructor',
  ],
});
