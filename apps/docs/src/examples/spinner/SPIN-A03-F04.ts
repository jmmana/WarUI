import {
  check,
  liveSpinner,
  panel,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A03-F04',
    title: 'Blocking interaction',
    description:
      'While the overlay is visible the covered content is `inert`: pointer, keyboard focus and the screen reader virtual cursor cannot reach it, and focus returns afterwards. With `block-interaction="false"` events pass through.',
    expectedBehavior:
      'With blocking on, the form ignores input; with it off, the form stays usable under the overlay.',
    controls: [check('block', 'Block interaction', true)],
    render(target, { block }) {
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      form.style.display = 'flex';
      form.style.flexDirection = 'column';
      form.style.gap = 'var(--war-space-sm)';
      form.addEventListener('submit', (event) => event.preventDefault());
      const name = doc.createElement('input');
      name.placeholder = 'Name';
      name.setAttribute('aria-label', 'Name');
      const save = doc.createElement('button');
      save.type = 'submit';
      save.textContent = 'Save';
      form.append(name, save);
      const spinner = liveSpinner(doc, [
        ['overlay', true],
        ['loading', true],
        ['label', 'Saving'],
        ['block-interaction', block === true ? 'true' : 'false'],
      ]);
      target.append(panel(doc, form, spinner));
    },
  },
  (frame) =>
    spinnerSource(frame, '<form>…</form>', [
      ['overlay', true],
      ['loading', true],
      ['block-interaction', 'true'],
    ]),
);
