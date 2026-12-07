import {
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A03-F09',
    title: 'Success and error feedback',
    description:
      'flash(kind) (also called after an action) swaps the icon for a check or cross for feedback-duration ms.',
    expectedBehavior: 'Press the buttons to flash a check or a cross.',
    controls: [
      {
        name: 'feedback-duration',
        label: 'Duration (ms)',
        type: 'number',
        default: 1500,
        min: 200,
        max: 5000,
      },
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const btn = iconButton(doc, 'Copy', [
        ['icon', 'heart'],
        ['feedback-duration', String(v['feedback-duration'])],
      ]) as HTMLElement & { flash(kind: string): void };
      const ok = doc.createElement('button');
      ok.textContent = 'Flash success';
      ok.addEventListener('click', () => btn.flash('success'));
      const bad = doc.createElement('button');
      bad.textContent = 'Flash error';
      bad.addEventListener('click', () => btn.flash('error'));
      target.append(row(doc, btn, ok, bad));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Copy'],
      ['icon', 'heart'],
      ['feedback-duration', '1500'],
    ]),
);
