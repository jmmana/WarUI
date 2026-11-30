import {
  button,
  buttonExample,
  buttonSource,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'link',
    title: 'Button in link mode',
    description: 'Set a destination to provide navigation with button styling.',
    expectedBehavior:
      'The control is exposed as a link and keeps native navigation and keyboard behavior.',
    controls: [
      {
        name: 'external',
        label: 'Open in a new tab',
        type: 'checkbox',
        default: false,
      },
    ],
    render(target, { external }) {
      const control = button(target.ownerDocument, 'Read the documentation', [
        ['href', '/'],
        ['variant', 'link'],
      ]);
      if (external) {
        control.setAttribute('target', '_blank');
        control.setAttribute('rel', 'noopener');
      }
      target.append(control);
    },
  },
  (frame) =>
    buttonSource(frame, 'Read the documentation', [
      ['href', '/'],
      ['variant', 'link'],
    ]),
);
