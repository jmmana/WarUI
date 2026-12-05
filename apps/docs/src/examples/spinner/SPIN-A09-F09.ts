import {
  action,
  card,
  check,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A09-F09',
    title: 'Smooth determinate progress interpolation (smoothProgress)',
    description:
      'Interpolates discrete `value` updates smoothly when `smooth-progress="true"` (default) and snaps instantaneously (`0ms`) when disabled, under `prefers-reduced-motion: reduce`, or in `WarUITestMode`.',
    expectedBehavior:
      'With `smoothProgress` enabled, the arc glides smoothly across discrete jumps; when disabled, it snaps immediately.',
    controls: [check('smoothProgress', 'Smooth Progress', true)],
    render(target, { smoothProgress }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['determinate', true],
        ['value', '15'],
        ['show-value', true],
        ...(smoothProgress ? [] : ([['smooth-progress', 'false']] as const)),
        ['label', 'Job progress'],
      ]);
      const info = paragraph(doc, '');

      const sync = (): void => {
        const stage = spinner.shadowRoot?.querySelector<HTMLElement>('.stage');
        const duration =
          stage?.style.getPropertyValue('--war-spinner-transition') || '0ms';
        info.textContent = `value=${spinner.resolvedValue}% · transition=${duration}`;
      };

      const jump = (delta: number): void => {
        spinner.value = Math.min(100, Math.max(0, spinner.resolvedValue + delta));
        void spinner.updateComplete.then(sync);
      };

      const buttons = doc.createElement('div');
      buttons.style.display = 'flex';
      buttons.style.flexWrap = 'wrap';
      buttons.style.gap = 'var(--war-space-xs)';
      buttons.append(
        action(doc, '+25% Step', () => jump(25)),
        action(doc, 'Retry Jump (-50%)', () => jump(-50)),
        action(doc, 'Reset 15%', () => {
          spinner.value = 15;
          void spinner.updateComplete.then(sync);
        }),
      );

      void spinner.updateComplete.then(sync);
      target.append(panel(doc, buttons, card(doc, spinner), info));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '15'],
      ['show-value', true],
      ['smooth-progress', 'true'],
      ['label', 'Job progress'],
    ]),
);
