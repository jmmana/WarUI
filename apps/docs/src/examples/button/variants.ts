import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

const variants = [
  'primary',
  'secondary',
  'tertiary',
  'danger',
  'ghost',
  'link',
];

export default buttonExample(
  {
    featureId: 'variants',
    title: 'Button variants',
    description: 'Use a variant to set the visual emphasis of an action.',
    expectedBehavior:
      'Changing the variant preserves the button label and keyboard behavior.',
    controls: [choice('variant', 'Variant', 'primary', variants)],
    render(target, { variant }) {
      target.append(
        button(target.ownerDocument, 'Save changes', [
          ['variant', String(variant)],
        ]),
      );
    },
  },
  (frame) => buttonSource(frame, 'Save changes', [['variant', 'primary']]),
);
