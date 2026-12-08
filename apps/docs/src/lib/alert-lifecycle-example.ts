import type { Example } from './examples.js';
import { alertExample, check, choice } from './alert-example.js';
import type { Attribute } from './element-example.js';

type Configure = NonNullable<Parameters<typeof alertExample>[0]['configure']>;

interface Feature {
  title: string;
  text: string;
  message: string;
  attrs: readonly Attribute[];
  controls?: Example['controls'];
  configure?: Configure;
}

const button = (target: HTMLElement, label: string, run: () => void) => {
  const b = target.ownerDocument.createElement('war-button');
  b.type = 'button';
  b.textContent = label;
  b.addEventListener('click', run);
  target.append(b);
};
const log = (target: HTMLElement) => {
  const out = target.ownerDocument.createElement('pre');
  target.append(out);
  return (line: string) => {
    out.textContent += `${line}\n`;
  };
};
const listen = (alert: HTMLElement, target: HTMLElement, events: string[]) => {
  const write = log(target);
  for (const name of events)
    alert.addEventListener(`war-${name}`, () => write(name));
};

const features: Feature[] = [
  {
    title: 'Manual dismiss via close control',
    text: 'The close button dismisses the alert and emits war-close; close() does the same from code.',
    message: 'Dismiss me.',
    attrs: [['closable', true]],
    configure: (alert, target) => {
      listen(alert, target, ['dismiss', 'close']);
      button(target, 'close()', () => alert.close());
    },
  },
  {
    title: 'Timed auto-dismissal',
    text: 'The alert closes by itself after the duration.',
    message: 'I will close in a few seconds.',
    attrs: [
      ['auto-close', true],
      ['duration', '4000'],
    ],
    controls: [
      choice('duration', 'Duration (ms)', '4000', ['2000', '4000', '8000']),
    ],
    configure: (alert, target, v) => {
      alert.setAttribute('duration', String(v.duration));
      listen(alert, target, ['close']);
      button(target, 'Show again', () => alert.show());
    },
  },
  {
    title: 'Pause on hover and focus',
    text: 'Hovering or focusing the alert pauses the timer; remainingTime shows what is left.',
    message: 'Hover me to pause.',
    attrs: [
      ['auto-close', true],
      ['duration', '8000'],
      ['closable', true],
    ],
    controls: [
      check('pauseOnHover', 'Pause on hover', true),
      check('pauseOnFocus', 'Pause on focus', true),
    ],
    configure: (alert, target, v) => {
      alert.setAttribute('pause-on-hover', String(v.pauseOnHover));
      alert.setAttribute('pause-on-focus', String(v.pauseOnFocus));
      const out = target.ownerDocument.createElement('output');
      target.append(out);
      const id = setInterval(() => {
        out.textContent = `Remaining: ${alert.remainingTime} ms`;
        if (!alert.isConnected) clearInterval(id);
      }, 200);
      button(target, 'Show again', () => alert.show());
    },
  },
  {
    title: 'Programmatic open and close',
    text: 'Use open, show(), hide() and toggle() from code.',
    message: 'Controlled from outside.',
    attrs: [],
    configure: (alert, target) => {
      button(target, 'show()', () => alert.show());
      button(target, 'hide()', () => alert.hide());
      button(target, 'toggle()', () => alert.toggle());
    },
  },
  {
    title: 'Enter and exit transition hooks',
    text: 'Enter and exit events fire around the transition.',
    message: 'Watch the lifecycle events.',
    attrs: [
      ['transition-duration', '400'],
      ['closable', true],
    ],
    configure: (alert, target) => {
      listen(alert, target, [
        'enter-start',
        'enter-end',
        'exit-start',
        'exit-end',
      ]);
      button(target, 'toggle()', () => alert.toggle());
    },
  },
  {
    title: 'Prevent close under conditions',
    text: 'A war-dismiss listener can call preventDefault to keep the alert open.',
    message: 'Unsaved changes: closing is blocked.',
    attrs: [
      ['closable', true],
      ['severity', 'warning'],
    ],
    controls: [check('block', 'Block closing', true)],
    configure: (alert, target, v) => {
      alert.addEventListener('war-dismiss', (e) => {
        if (v.block) e.preventDefault();
      });
      listen(alert, target, ['dismiss', 'close']);
    },
  },
  {
    title: 'Persistent alerts',
    text: 'A persistent alert with an id stays dismissed after reload.',
    message: 'Dismiss me once; I stay gone after reload.',
    attrs: [
      ['persistent', true],
      ['id', 'alert-persist-demo'],
      ['closable', true],
    ],
    configure: (alert, target) => {
      button(target, 'Reset', () => {
        localStorage.removeItem('war-alert:dismissed:alert-persist-demo');
        alert.show();
      });
    },
  },
  {
    title: 'Queue and sequential display',
    text: 'Alerts in one queue show one at a time, highest priority first.',
    message: 'First (low priority).',
    attrs: [
      ['queue', 'demo'],
      ['closable', true],
    ],
    configure: (alert, target) => {
      const other = target.ownerDocument.createElement('war-alert');
      other.textContent = 'Second (high priority) shows first.';
      other.setAttribute('queue', 'demo');
      other.setAttribute('queue-priority', '5');
      other.setAttribute('closable', '');
      target.append(other);
    },
  },
  {
    title: 'Auto-close progress indicator',
    text: 'A bar shows how long is left and pauses with the timer.',
    message: 'Progress shrinks as time runs out.',
    attrs: [
      ['auto-close', true],
      ['duration', '6000'],
      ['show-progress', true],
    ],
    controls: [choice('progressType', 'Type', 'bar', ['bar', 'thin'])],
    configure: (alert, target, v) => {
      alert.setAttribute('progress-type', String(v.progressType));
      button(target, 'Show again', () => alert.show());
    },
  },
  {
    title: 'Restore dismissed alerts',
    text: 'restoreLast() reopens the most recently dismissed alert.',
    message: 'Close me, then restore me.',
    attrs: [
      ['closable', true],
      ['history-size', '5'],
    ],
    configure: (alert, target) => {
      button(target, 'restoreLast()', () => alert.restoreLast());
    },
  },
  {
    title: 'Conditional auto-close by severity',
    text: 'Errors stay open while info alerts close quickly.',
    message: 'The duration depends on the severity.',
    attrs: [
      ['auto-close', true],
      ['duration', '5000'],
    ],
    controls: [
      choice('severity', 'Severity', 'info', [
        'info',
        'success',
        'warning',
        'error',
      ]),
    ],
    configure: (alert, target, v) => {
      alert.setAttribute('severity', String(v.severity));
      alert.durationBySeverity = {
        info: 2000,
        success: 2000,
        warning: 6000,
        error: 0,
      };
      button(target, 'Show again', () => alert.show());
    },
  },
  {
    title: 'Lifecycle state machine',
    text: 'state moves through closed, entering, open and exiting; war-state-change reports it.',
    message: 'Watch the state.',
    attrs: [
      ['transition-duration', '300'],
      ['closable', true],
    ],
    configure: (alert, target) => {
      const write = log(target);
      alert.addEventListener('war-state-change', (e) => {
        const d = (e as CustomEvent<{ from: string; to: string }>).detail;
        write(`${d.from} -> ${d.to}`);
      });
      button(target, 'toggle()', () => alert.toggle());
    },
  },
];

export function alertLifecycleExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const f = features[index];
  if (!f || featureId !== `ALER-A03-F${String(index + 1).padStart(2, '0')}`)
    throw new Error(`Unknown alert lifecycle feature: ${featureId}`);
  return alertExample({
    featureId,
    title: f.title,
    description: f.text,
    expectedBehavior: f.text,
    controls: f.controls ?? [],
    message: f.message,
    attributes: f.attrs,
    configure: f.configure,
  });
}
