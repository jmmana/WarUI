import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A11-F10',
  'Test hooks and stable selectors',
  'Stable test ids, a snapshot and an event log; unset test-id removes the hooks.',
  {
    attributes: [
      ['label', 'Search'],
      ['test-id', 'search'],
      ['suggestions', 'Apple; Banana'],
    ],
    actions: [
      [
        'Remove hooks',
        (box) => {
          box.testId = '';
        },
      ],
    ],
    readout: (box) =>
      `ids: ${[...(box.shadowRoot?.querySelectorAll('[data-testid]') ?? [])].map((node) => node.getAttribute('data-testid')).join(', ')}\n${JSON.stringify(box.getState())}\nlog: ${box.eventLog
        .map((entry) => entry.type)
        .slice(-5)
        .join(', ')}`,
  },
);
