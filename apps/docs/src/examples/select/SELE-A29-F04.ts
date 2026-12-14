import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A29-F04',
  title: 'Literal matching of regex-special characters',
  description:
    'Type "a.b", "(x", "c++" or "[": the characters match literally and nothing throws.',
  attributes: [['searchable', true]],
  options: ['a.b', 'axb', '(x)', 'c++', '[z]'],
});
