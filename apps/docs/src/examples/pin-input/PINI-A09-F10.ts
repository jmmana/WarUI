import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A09-F10',
  title: 'Test hooks',
  expectedBehavior: 'A snapshot and event log are available.',
  controls: [],
  attributes: () => [
    ['test-id', 'otp'],
    ['log-events', true],
  ],
  setup: (el, { say, button }) => {
    button('Snapshot', () =>
      say(JSON.stringify({ ...el.getState(), log: el.eventLog })),
    );
  },
});
