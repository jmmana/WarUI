import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'sizes',
    title: 'Button sizes and width',
    description: 'Choose a size and optionally fill the available width.',
    expectedBehavior:
      'Size changes the padding and text scale. Full width fills the available inline space.',
    controls: [
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
      { name: 'wide', label: 'Full width', type: 'checkbox', default: false },
    ],
    render(target, { size, wide }) {
      const control = button(target.ownerDocument, 'Continue', [
        ['size', String(size)],
      ]);
      control.toggleAttribute('full-width', wide === true);
      target.append(control);
    },
  },
  (frame) =>
    buttonSource(frame, 'Continue', [
      ['size', 'lg'],
      ['full-width', true],
    ]),
);
