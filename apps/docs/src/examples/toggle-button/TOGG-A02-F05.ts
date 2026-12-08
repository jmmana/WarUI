import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A02-F05',
    title: 'Loading and busy indicator',
    description:
      'loading shows an inline spinner, sets aria-busy and ignores clicks so the size stays stable.',
    expectedBehavior: 'While loading is true clicks do nothing.',
    controls: [check('loading', 'Loading', true)],
    render(target, { loading: value }) {
      const doc = target.ownerDocument;
      const btn = toggleButton(doc, '', [
        ['label', 'Save'],
        ['loading', Boolean(value)],
      ]);
      target.append(btn);
    },
  },
  (frame) =>
    toggleButtonSource(frame, '', [
      ['label', 'Save'],
      ['loading', true],
    ]),
);
