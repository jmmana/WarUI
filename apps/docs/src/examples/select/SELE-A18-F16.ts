import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F16',
  'Per-option direction and auto-detection',
  'Each option and tag takes the direction of its first strong character, in an LTR page.',
  {
    attributes: [
      ['label', 'Language'],
      ['multiple', true],
    ],
    options: ['English', 'العربية', 'עברית', 'Español', '日本語', 'فارسی'],
    props: { value: ['العربية', 'English'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Page LTR': (el) => el.setAttribute('dir', 'ltr'),
      'Page RTL': (el) => el.setAttribute('dir', 'rtl'),
    },
  },
);
