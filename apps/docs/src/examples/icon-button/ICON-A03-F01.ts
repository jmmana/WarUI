import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A03-F01',
    title: 'Click, link and submit behaviours',
    description:
      'An icon button works as a plain button, a link (href) or a form submit; disabled buttons ignore all three.',
    expectedBehavior: 'Each mode reports what it did in the log.',
    controls: [choice('mode', 'Mode', 'button', ['button', 'link', 'submit'])],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const log = readout(doc, 'Ready');
      const form = doc.createElement('form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        log.textContent = 'Form submitted';
      });
      const btn = iconButton(doc, 'Send', [
        ['icon', 'send'],
        ...(v.mode === 'link' ? ([['href', '#icon-link']] as const) : []),
        ...(v.mode === 'submit' ? ([['type', 'submit']] as const) : []),
      ]);
      btn.addEventListener('war-icon-button-click', () => {
        log.textContent = `Clicked as ${String(v.mode)}`;
      });
      form.append(btn);
      target.append(form, log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Send'],
      ['icon', 'send'],
      ['type', 'submit'],
    ]),
);
