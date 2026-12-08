import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F07',
  'Limit feedback and helper messaging',
  'Reaching a limit shows and announces a message; a hint explains it beforehand.',
  {
    attributes: [multi, ['max-selected', '2'], ['hint', 'Choose up to two']],
    options: plain,
    props: { messages: { maxReached: 'Only {count} herbs fit' } },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
