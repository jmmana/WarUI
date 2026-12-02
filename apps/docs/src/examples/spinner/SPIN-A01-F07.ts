import {
  card,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A01-F07',
    title: 'Indeterminate to determinate switch',
    description:
      'A download starts with an unknown size and learns it later. The turning arc eases into its true position instead of jumping.',
    expectedBehavior:
      'The spinning arc settles smoothly at 72 percent after the switch time; the button switches back to the endless animation.',
    controls: [
      num('switchTime', 'Switch time (ms)', 2000, 0, 10000),
      num('duration', 'Transition duration (ms)', 600, 0, 3000),
    ],
    render(target, { switchTime, duration }) {
      const doc = target.ownerDocument;
      const ring = spinner(doc, [
        ['size', 'xl'],
        ['label', 'Downloading'],
        ['show-value', ''],
        ['transition-duration', String(duration)],
      ]);
      const button = doc.createElement('button');
      const learn = (): void => {
        ring.setAttribute('determinate', '');
        ring.setAttribute('value', '72');
        button.textContent = 'Forget the total';
      };
      const forget = (): void => {
        ring.removeAttribute('determinate');
        button.textContent = 'Supply the total';
      };
      button.type = 'button';
      button.textContent = 'Supply the total';
      button.addEventListener('click', () =>
        ring.hasAttribute('determinate') ? forget() : learn(),
      );
      target.append(card(doc, ring, button));
      setTimeout(learn, Number(switchTime));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '72'],
      ['transition-duration', '600'],
      ['label', 'Downloading'],
    ]),
);
