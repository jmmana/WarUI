import {
  action,
  attrs,
  card,
  choice,
  liveSpinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A05-F11',
    title: 'High-contrast focus-visible rings on controls',
    description:
      'Applies crisp `:focus-visible` outlines using `--war-spinner-focus-ring-color` and `--war-spinner-focus-ring-offset` to interactive spinner controls without overflow clipping.',
    expectedBehavior:
      'Focusing the Cancel button via keyboard or the Focus action displays an unclipped high-contrast focus ring.',
    controls: [choice('theme', 'Backdrop theme', 'light', ['light', 'dark'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const theme = String(values.theme ?? 'light');
      const el = liveSpinner(doc, [
        ['cancelable', true],
        ['label', 'Generating report'],
        ['label-placement', 'end'],
        ...attrs(values, { theme: 'theme' }),
      ]);
      const focusBtn = action(doc, 'Focus Cancel Button', () => {
        const cancel = el.shadowRoot?.querySelector<HTMLButtonElement>('.cancel');
        cancel?.focus();
      });
      const box = card(doc, el, focusBtn);
      box.setAttribute('data-war-theme', theme);
      target.append(box);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['cancelable', true],
      ['label', 'Generating report'],
      ['theme', 'light'],
    ]),
);
