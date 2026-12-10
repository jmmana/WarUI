import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A29-F03',
  title: 'Safe search-match highlighting',
  description:
    'Type "<b>" to find the first label; the match is shown as text.',
  attributes: [['searchable', true]],
  options: [
    '<b>Bold</b> name',
    '<img src=x onerror=alert(1)>',
    '<script>alert(1)</script>',
    '&amp; entity <!-- note -->',
    'Plain Ana',
    '"><svg onload=alert(1)>',
  ],
});
