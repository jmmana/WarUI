import {
  action,
  card,
  check,
  liveSpinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A04-F01',
    title: 'Active flag',
    description:
      'Shows or hides the spinner with the `active` flag. `show()` and `hide()` mirror the property, and the busy state follows it.',
    expectedBehavior:
      'The spinner appears and disappears with the flag; `aria-busy` is true only while it is active.',
    controls: [check('active', 'Active', true)],
    render(target, { active }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['label', 'Loading data'],
        ...(active ? [] : ([['active', 'false']] as const)),
      ]);
      const state = doc.createElement('span');
      const sync = (): void => {
        state.textContent = `active = ${String(spinner.active)}`;
      };
      spinner.addEventListener('war-show', sync);
      spinner.addEventListener('war-hide', sync);
      sync();
      target.append(
        card(
          doc,
          spinner,
          action(doc, 'show()', () => void spinner.show()),
          action(doc, 'hide()', () => void spinner.hide()),
          state,
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Loading data'],
      ['active', 'false'],
    ]),
);
