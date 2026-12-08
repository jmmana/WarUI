import {
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A03-F06',
    title: 'Confirm before action',
    description:
      'confirm asks for a second click within confirm-timeout; Escape or leaving the button cancels.',
    expectedBehavior:
      'The first click only asks; the second click runs the action.',
    controls: [
      {
        name: 'confirm',
        label: 'Message',
        type: 'text',
        default: 'Delete this item?',
      },
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Delete', [
        ['icon', 'close'],
        ['confirm', String(v.confirm)],
        ['confirm-timeout', '4000'],
      ]);
      btn.addEventListener('war-icon-button-confirm-request', () => {
        log.textContent = 'Click again to confirm';
      });
      btn.addEventListener('war-icon-button-confirm-cancel', () => {
        log.textContent = 'Cancelled';
      });
      btn.addEventListener('war-icon-button-click', () => {
        log.textContent = 'Deleted';
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Delete'],
      ['icon', 'close'],
      ['confirm', 'Delete this item?'],
    ]),
);
