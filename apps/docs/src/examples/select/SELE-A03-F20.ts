import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F20',
  'Per-Value Tag Colour and Status',
  'A coloured dot per value, next to the text so colour is never the only cue.',
  {
    attributes: [
      ['label', 'Services'],
      ['multiple', true],
    ],
    options: [
      { value: 'api', label: 'API: healthy', tone: 'success' },
      { value: 'db', label: 'Database: slow', tone: 'warning' },
      { value: 'mail', label: 'Mail: down', tone: 'danger' },
    ],
    props: { tagTone: 'tone', value: ['api', 'db', 'mail'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
