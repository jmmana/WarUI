import {
  check,
  choice,
  liveSpinner,
  paragraph,
  spinnerExample,
  spinnerSource,
  wait,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A03-F06',
    title: 'Button loading state',
    description:
      'Provides a small inline spinner for buttons that preserves width, keeps focus on the button, marks it `aria-busy` and `aria-disabled`, and ignores repeated clicks while work runs. The label can stay, hide or change.',
    expectedBehavior:
      'Clicking Save starts a short task: the button shows a spinner without changing width, ignores extra clicks, and restores afterwards.',
    controls: [
      choice('labelMode', 'Label while loading', 'keep', [
        'keep',
        'hide',
        'Saving…',
      ]),
      check('preserveWidth', 'Preserve width', true),
    ],
    render(target, { labelMode, preserveWidth }) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.display = 'flex';
      row.style.flexWrap = 'wrap';
      row.style.alignItems = 'center';
      row.style.gap = 'var(--war-space-md)';

      const button = doc.createElement('button');
      button.type = 'button';
      button.style.display = 'inline-flex';
      button.style.alignItems = 'center';
      button.style.justifyContent = 'center';
      button.style.paddingBlock = 'var(--war-space-xs)';
      button.style.paddingInline = 'var(--war-space-md)';
      button.style.borderRadius = 'var(--war-radius-md)';
      button.style.border =
        'var(--war-border-width) solid var(--war-color-primary)';
      button.style.background = 'var(--war-color-primary)';
      button.style.color = 'var(--war-color-on-primary)';
      button.style.font = 'inherit';
      button.style.cursor = 'pointer';

      const spinner = liveSpinner(doc, [
        ['button-mode', true],
        ['label-while-loading', String(labelMode)],
        ...(preserveWidth === false
          ? ([['preserve-width', 'false']] as const)
          : []),
      ]);
      spinner.textContent = 'Save changes';
      button.append(spinner);

      let clicks = 0;
      const status = paragraph(doc, 'Clicks accepted: 0');
      button.addEventListener('click', () => {
        clicks += 1;
        status.textContent = `Clicks accepted: ${clicks} (saving…)`;
        void spinner.show();
        void wait(1800).then(() => {
          void spinner.hide();
          status.textContent = `Clicks accepted: ${clicks} (idle)`;
        });
      });

      row.append(button, status);
      target.append(row);
    },
  },
  (frame) =>
    spinnerSource(frame, 'Save changes', [
      ['button-mode', true],
      ['loading', true],
      ['label-while-loading', 'Saving…'],
    ]),
);
