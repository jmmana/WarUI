import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F08',
  'Normalization of created values',
  'New entries are trimmed and lower-cased.',
  {
    attributes: [['creatable', true], multi],
    options: plain,
    props: { normalizeCreated: (text: string) => text.trim().toLowerCase() },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
