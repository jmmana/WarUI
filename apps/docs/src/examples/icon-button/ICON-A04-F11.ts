import {
  check,
  iconButton,
  iconButtonExample as example,
  iconButtonSource as source,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default example(
  {
    featureId: 'ICON-A04-F11',
    title: 'Analytics-free hooks',
    description:
      'war-icon-button-use reports kind, label, icon, active and a timestamp as plain data; the library sends nothing, the host decides.',
    expectedBehavior: 'Each click shows the plain payload the host receives.',
    controls: [check('toggle', 'Toggle button', false)],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Download', [
        ['icon', 'send'],
        ...(v.toggle ? ([['toggle', true]] as const) : []),
      ]);
      btn.addEventListener('war-icon-button-use', (e) => {
        log.textContent = JSON.stringify((e as CustomEvent).detail);
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    source(frame, '', [
      ['label', 'Download'],
      ['icon', 'send'],
    ]),
);
