import {
  action,
  card,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A09-F04',
    title: 'Fault-tolerant value & prop clamping',
    description:
      'Sanitizes and clamps invalid, `NaN`, negative, or `> 100` progress values and unknown enum strings (`size`, `variant`, `color`, `mode`, `type`) safely without throwing uncaught exceptions.',
    expectedBehavior:
      'Invalid inputs normalize or fall back cleanly while keeping `aria-valuenow` strictly within `[0, 100]`.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['determinate', true],
        ['value', '50'],
        ['show-value', true],
        ['label', 'Clamped progress'],
      ]);
      const readout = paragraph(doc, '');

      const sync = (): void => {
        readout.textContent = `resolvedValue=${spinner.resolvedValue} · aria-valuenow=${spinner.getAttribute('aria-valuenow')} · size=${spinner.size} · variant=${spinner.variant} · mode=${spinner.mode}`;
      };

      const apply = (fn: () => void): void => {
        fn();
        void spinner.updateComplete.then(sync);
      };

      const buttons = doc.createElement('div');
      buttons.style.display = 'flex';
      buttons.style.flexWrap = 'wrap';
      buttons.style.gap = 'var(--war-space-xs)';
      buttons.append(
        action(doc, 'Inject NaN', () =>
          apply(() => {
            spinner.value = Number.NaN;
          }),
        ),
        action(doc, 'Inject -25', () =>
          apply(() => {
            spinner.value = -25;
          }),
        ),
        action(doc, 'Inject 150', () =>
          apply(() => {
            spinner.value = 150;
          }),
        ),
        action(doc, 'Inject Invalid Enum Props', () =>
          apply(() => {
            spinner.size = 'giant';
            spinner.variant = 'bogus';
            (spinner as unknown as { mode: string }).mode = 'floating';
          }),
        ),
        action(doc, 'Reset Valid Props', () =>
          apply(() => {
            spinner.value = 65;
            spinner.size = 'md';
            spinner.variant = 'primary';
            spinner.mode = 'inline';
          }),
        ),
      );

      void spinner.updateComplete.then(sync);
      target.append(panel(doc, buttons, card(doc, spinner), readout));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '50'],
      ['show-value', true],
      ['label', 'Upload progress'],
    ]),
);
