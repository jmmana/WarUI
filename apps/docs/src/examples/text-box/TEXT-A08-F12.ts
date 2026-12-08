import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F12',
  'Datalist suggestion source (static)',
  'Focus the field and type c to see the suggestions.',
  {
    properties: () => ({
      suggestions: ['Cancún', 'Chihuahua', 'Colima', 'Culiacán'],
    }),
  },
);
