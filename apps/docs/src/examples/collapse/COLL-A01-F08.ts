import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A01-F08',
  'Programmatic API',
  'Call show(), hide() or toggle(); each returns a promise that resolves when the motion ends.',
  {
    name: 'method',
    label: 'Method',
    type: 'select',
    options: [
      { value: 'show', label: 'show()' },
      { value: 'hide', label: 'hide()' },
      { value: 'toggle', label: 'toggle()' },
    ],
    default: 'show',
  },
  {},
  (panel, value, target) => {
    const doc = target.ownerDocument;
    const run = doc.createElement('button');
    run.type = 'button';
    run.textContent = 'Run method';
    const log = doc.createElement('output');
    run.onclick = () => {
      const call =
        value === 'hide'
          ? panel.hide()
          : value === 'toggle'
            ? panel.toggle()
            : panel.show();
      log.textContent = 'Running…';
      void call.then((done) => {
        log.textContent = done ? 'Motion finished' : 'Request refused';
      });
    };
    target.append(run, log);
  },
);
