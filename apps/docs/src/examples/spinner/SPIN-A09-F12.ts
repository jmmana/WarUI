import { createSpinnerController } from '@warlockcode/warui';
import {
  action,
  check,
  num,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A09-F12',
    title: 'Headless spinner state, progress & ARIA engine (createSpinnerController)',
    description:
      'Exports `createSpinnerController()` with zero CSS dependencies: clamped progress math, WAI-ARIA prop getters (`getSpinnerProps()`, `getLabelProps()`, `getCancelButtonProps()`), reduced-motion awareness, and `.destroy()` cleanup.',
    expectedBehavior:
      'The bespoke custom meter updates ARIA attributes, clamped percentages, and cancel state directly from the headless controller.',
    controls: [
      num('value', 'Progress (%)', 45, 0, 100),
      check('spinning', 'Spinning', true),
    ],
    render(target, { value, spinning }) {
      const doc = target.ownerDocument;
      const status = paragraph(doc, '');
      const controller = createSpinnerController({
        determinate: true,
        value: Number(value),
        spinning: Boolean(spinning),
        label: 'Headless export job',
        cancelable: true,
        cancelLabel: 'Cancel export',
        onCancel: ({ elapsed }) => {
          status.textContent = `Canceled after ${elapsed} ms`;
        },
      });

      const host = doc.createElement('div');
      host.style.display = 'flex';
      host.style.flexDirection = 'column';
      host.style.gap = 'var(--war-space-xs)';

      const barTrack = doc.createElement('div');
      barTrack.style.blockSize = '0.5rem';
      barTrack.style.borderRadius = 'var(--war-radius-full)';
      barTrack.style.background = 'var(--war-color-border-subtle)';
      barTrack.style.overflow = 'hidden';

      const barFill = doc.createElement('div');
      barFill.style.blockSize = '100%';
      barFill.style.background = 'var(--war-color-primary)';
      barTrack.append(barFill);

      const labelEl = paragraph(doc, '');
      const ariaDump = doc.createElement('pre');
      ariaDump.style.margin = '0';
      ariaDump.style.fontSize = 'var(--war-font-size-xs)';

      const cancelBtn = action(doc, 'Cancel export', () => {
        controller.getCancelButtonProps().onClick();
      });

      const sync = (): void => {
        const state = controller.getState();
        const aria = controller.getSpinnerProps();
        const labelProps = controller.getLabelProps();
        const cancelProps = controller.getCancelButtonProps();

        for (const [k, v] of Object.entries(aria)) {
          if (v === undefined) host.removeAttribute(k);
          else host.setAttribute(k, v);
        }
        barFill.style.inlineSize = `${state.percent}%`;
        labelEl.id = labelProps.id;
        labelEl.textContent = `${labelProps.textContent}: ${state.valueText} (${state.spinning ? 'spinning' : 'idle'})`;
        cancelBtn.hidden = cancelProps.hidden;
        cancelBtn.disabled = cancelProps.disabled;
        ariaDump.textContent = JSON.stringify(aria, null, 2);
      };

      controller.subscribe(sync);
      sync();

      host.append(labelEl, barTrack, cancelBtn, status, ariaDump);
      target.append(panel(doc, host));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '45'],
      ['cancelable', 'true'],
      ['label', 'Headless export job'],
    ]),
);
