import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F18',
  'Deferred Commit with Done/Cancel Footer',
  'Choices apply only with Done.',
  {
    attributes: [
      ['multiple', true],
      ['confirm-selection', true],
    ],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    events: ['war-change'],
  },
);
