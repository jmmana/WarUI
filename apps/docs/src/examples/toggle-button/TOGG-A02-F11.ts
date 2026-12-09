import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A02-F11',
    title: 'Two-line wrapped label',
    description:
      'wrap-label lets long labels wrap onto several lines instead of truncating.',
    expectedBehavior: 'The label wraps inside the narrow box.',
    controls: [check('wrap-label', 'Wrap label', true)],
    render(target, { 'wrap-label': value }) {
      const doc = target.ownerDocument;
      target.style.inlineSize = '10rem';
      const btn = toggleButton(doc, '', [
        ['label', 'Two word option tile'],
        ['wrap-label', Boolean(value)],
      ]);
      target.append(btn);
    },
  },
  (frame) =>
    toggleButtonSource(frame, '', [
      ['label', 'Two word option tile'],
      ['wrap-label', true],
    ]),
);
