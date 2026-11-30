import {
  button,
  buttonExample,
  buttonSource,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'loading',
    title: 'Loading button',
    description: 'Mark the action as busy while work is in progress.',
    expectedBehavior:
      'The spinner appears, the label remains available to screen readers, and clicks are ignored.',
    controls: [
      { name: 'loading', label: 'Loading', type: 'checkbox', default: true },
    ],
    render(target, { loading }) {
      const control = button(target.ownerDocument, 'Save changes');
      control.toggleAttribute('loading', loading === true);
      target.append(control);
    },
  },
  (frame) => buttonSource(frame, 'Save changes', [['loading', true]]),
);
