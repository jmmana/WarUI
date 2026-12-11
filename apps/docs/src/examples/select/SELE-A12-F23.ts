import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F23',
  'Cancelable key action event',
  'war-key-action fires before each list key acts.',
  { options: cities, events: ['war-key-action'] },
);
