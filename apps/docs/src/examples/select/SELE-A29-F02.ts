import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A29-F02',
  title: 'Escaped display of selected values',
  description: 'The trigger and tags show a payload label as text only.',
  attributes: [['multiple', true]],
  options: [
    '<b>Bold</b> name',
    '<img src=x onerror=alert(1)>',
    '<script>alert(1)</script>',
    '&amp; entity <!-- note -->',
    'Plain Ana',
    '"><svg onload=alert(1)>',
  ],
  setup(element) {
    Object.assign(element, {
      value: ['<img src=x onerror=alert(1)>', '"><svg onload=alert(1)>'],
    });
  },
});
