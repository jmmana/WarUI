import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A01-F01',
    title: 'Show and hide',
    description:
      'Show or hide the backdrop with the open property, show() and hide(). The button above it stays interactive.',
    expectedBehavior:
      'The layer fades in and out; the status line reports the event and its cause; the toggle button keeps working while the backdrop is visible.',
    controls: [check('open', 'Open', true)],
    render(target, { open }) {
      backdropDemo(target, open ? [['open', true]] : []);
    },
  },
  (frame) => backdropSource(frame, '', [['open', true]]),
);
