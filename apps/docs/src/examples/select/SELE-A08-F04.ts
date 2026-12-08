import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F04',
  'Token separators (comma, semicolon, Tab, custom)',
  'Comma, semicolon or Tab ends a new entry.',
  {
    attributes: [['creatable', true], multi],
    options: plain,
    props: { tokenSeparators: ',;\t' },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
