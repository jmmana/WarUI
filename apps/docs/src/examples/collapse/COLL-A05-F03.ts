import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A05-F03',
  'Focus management',
  'The tracker shows where focus lands after each action.',
  {
    name: 'action',
    label: 'Action',
    type: 'select',
    default: 'focus',
    options: [
      { value: 'focus', label: 'Call focus()' },
      { value: 'close', label: 'Close from inside' },
    ],
  },
  { open: '' },
  (panel, value, target) => {
    const tracker = target.ownerDocument.createElement('output');
    const inside = target.ownerDocument.createElement('button');
    inside.textContent = 'Inside the panel';
    panel.append(inside);
    const run = target.ownerDocument.createElement('button');
    run.textContent = 'Run action';
    target.append(run, tracker);
    run.addEventListener('click', () => {
      if (value === 'focus') panel.focus();
      else {
        inside.focus();
        void panel.toggle(false);
      }
      queueMicrotask(() =>
        setTimeout(() => {
          tracker.textContent = panel.shadowRoot?.activeElement
            ? 'Focus is on the trigger'
            : 'Focus is elsewhere';
        }, 50),
      );
    });
  },
);
