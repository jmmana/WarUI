import type { Example } from '../../lib/examples.js';
import { WarCalendarLifecycle } from '@warlockcode/warui';
import { action, eventLog, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendarLifecycle } from '@warlockcode/warui';

const calendar = new WarCalendarLifecycle(document.querySelector('#host'));

calendar.on('mount', () => attachTooltips(calendar.el));
calendar.on('beforedestroy', () => detachTooltips(calendar.el));
calendar.on('beforeupdate', ({ changed }) => {
  console.log('about to change', changed);
  return false; // cancels the update
});
calendar.on('update', ({ changes }) => console.log(changes));

calendar.mount();
calendar.setOptions({ showFooter: false });
calendar.destroy();`;

const eventNames = [
  'beforemount',
  'mount',
  'beforeupdate',
  'update',
  'beforedestroy',
  'destroy',
] as const;

export default {
  featureId: 'CALE-A01-F16',
  title: 'Lifecycle events: mount, update, destroy',
  description:
    'Ordered before and after lifecycle events let integrators hook into setup, re-render and teardown.',
  expectedBehavior:
    'Each action logs its before and after events in order with timestamps. With the cancel checkbox on, beforeupdate returns false and no update occurs. Destroy logs beforedestroy then destroy; afterwards the log notes that no further events fire.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'on / once / off',
      description:
        'Subscribe to beforemount, mount, beforeupdate, update, beforedestroy and destroy (plus regionvisibilitychange and error). on() and once() return an unsubscribe function. A throwing handler does not stop the others and emits an error event. Order is guaranteed: beforemount, mount, any number of beforeupdate/update pairs, beforedestroy, destroy.',
      type: '(type: K, listener: (detail) => void | boolean) => () => void',
    },
    {
      kind: 'Method',
      name: 'beforeupdate',
      description:
        'Cancellable: a handler that returns false prevents the update. The payload lists the changed option keys and their previous and next values. setOptions calls made inside an update handler are queued, not nested. No events fire after destroy.',
      type: '({ type, timestamp, changed, changes }) => void | boolean',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const host = doc.createElement('div');
    host.style.cssText =
      'min-block-size:8rem;border:2px dashed currentColor;padding:0.5rem';
    const calendar = new WarCalendarLifecycle(host, { footerContent: 'Footer' });
    const log = eventLog(doc, { limit: 50, live: true });
    let cancel = false;

    for (const name of eventNames) {
      calendar.on(name, (detail) => {
        const keys = 'changed' in detail ? ` [${detail.changed.join(', ')}]` : '';
        const time = new Date(detail.timestamp).toISOString().slice(11, 23);
        log.write(`${time} ${name}${keys}`);
        if (name === 'beforeupdate' && cancel) {
          log.write(`${time} beforeupdate cancelled`);
          return false;
        }
        return undefined;
      });
    }

    const destroyedNote = (): boolean => {
      if (!calendar.isDestroyed) return false;
      log.write('Calendar is destroyed: no further events fire.');
      return true;
    };

    target.append(
      action(doc, 'Mount', () => {
        if (!destroyedNote()) calendar.mount();
      }),
      action(doc, 'Update option (toggle footer)', () => {
        if (destroyedNote()) return;
        calendar.setOptions({ showFooter: !calendar.getOption('showFooter') });
      }),
      action(doc, 'Destroy', () => {
        if (!destroyedNote()) calendar.destroy();
      }),
      action(doc, 'Clear log', () => log.clear()),
      toggle(doc, 'Cancel beforeupdate', false, (checked) => {
        cancel = checked;
      }),
      host,
      log.element,
    );
  },
} satisfies Example;