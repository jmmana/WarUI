import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A29-F01',
  title: 'Plain-text option labels by default',
  description:
    'Labels with markup show as literal text; nothing is parsed or run.',
  options: [
    '<b>Bold</b> name',
    '<img src=x onerror=alert(1)>',
    '<script>alert(1)</script>',
    '&amp; entity <!-- note -->',
    'Plain Ana',
    '"><svg onload=alert(1)>',
  ],
});
