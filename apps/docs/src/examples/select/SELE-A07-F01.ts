import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A07-F01',
  title: 'Option groups with headers',
  description: 'Nested groups render under their headers.',
  options: [
    { label: 'Stone fruit', options: ['Apricot', 'Cherry'] },
    { label: 'Citrus', options: ['Lemon', 'Orange juice'] },
  ],
});
