import { warDateTimeEventNames } from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const t0 = Date.UTC(2024, 2, 15, 10);
const march = (extra: Record<string, unknown> = {}) => ({
  mode: 'datetime',
  valueType: 'iso',
  isoFormat: 'utc',
  format: 'yyyy-MM-dd HH:mm',
  hourCycle: 'h23',
  defaultValue: '2024-03-15T10:00:00Z',
  viewDate: t0,
  today: t0,
  now: () => t0,
  ...extra,
});
const listen = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) =>
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`),
    );
};
const popup = (extra: Record<string, unknown> = {}) =>
  march({ display: 'popup', ...extra });
const readout = (h: Harness, label: string, text: () => string) => {
  const p = h.note(label, text());
  const update = () => {
    p.textContent = `${label}: ${text()}`;
  };
  for (const name of warDateTimeEventNames)
    h.el.addEventListener(`war-${name}`, () => queueMicrotask(update));
  return update;
};
const type = (h: Harness, text: string) => {
  const input =
    h.el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new FocusEvent('blur'));
};

export const apiDemos: Record<string, Feature> = {
  'DATE-A25-F01': {
    title: 'change event: committed value changes',
    behaviour:
      'Typing a new time and leaving the field raises value-change with the new and previous values.',
    props: march(),
    setup: (h) => {
      listen(h, 'value-change');
      h.button('Type 11:30', () => type(h, '2024-03-15 11:30'));
    },
  },
  'DATE-A25-F02': {
    title: 'input vs change',
    behaviour:
      'value-input fires while text is being edited; value-change only on commit.',
    props: march(),
    setup: (h) => {
      listen(h, 'value-input', 'value-change');
      h.button('Type 12:00', () => type(h, '2024-03-15 12:00'));
    },
  },
  'DATE-A25-F04': {
    title: 'open and close events with reasons',
    behaviour:
      'open-change reports every opening and closing; before-close carries the reason.',
    props: popup(),
    setup: (h) => {
      listen(h, 'open-change', 'before-close');
      h.button('Open', () => h.el.show());
      h.button('Close', () => h.el.hide({ reason: 'button' }));
    },
  },
  'DATE-A25-F06': {
    title: 'viewChange event',
    behaviour:
      'Switching between days, months and years raises view-change with the previous view.',
    props: march({ display: 'inline' }),
    setup: (h) => {
      listen(h, 'view-change');
      h.button('Month view', () => h.el.setView('month'));
      h.button('Year view', () => h.el.setView('year'));
      h.button('Day view', () => h.el.setView('day'));
    },
  },
  'DATE-A25-F07': {
    title: 'monthNavigate event',
    behaviour: 'navigateTo raises navigation with the month reached.',
    props: march({ display: 'inline' }),
    setup: (h) => {
      listen(h, 'navigation');
      h.button('Go to June 2025', () => h.el.navigateTo(Date.UTC(2025, 5, 10)));
    },
  },
  'DATE-A25-F08': {
    title: 'error event: validation state transitions',
    behaviour:
      'Typing a date past max raises validation with the reason; a valid date clears it.',
    props: march({ max: '2024-03-20', outOfRange: 'reject' }),
    setup: (h) => {
      listen(h, 'invalid', 'range-violation');
      h.button('Type 2024-04-01', () => type(h, '2024-04-01 10:00'));
      h.button('Type 2024-03-18', () => type(h, '2024-03-18 10:00'));
    },
  },
  'DATE-A25-F10': {
    title: 'Unified payload: source and reason',
    behaviour:
      'The wildcard subscription gets type, source, reason, timestamp and depth for every event.',
    props: march(),
    setup: (h) => {
      h.el.subscribe('*', (e) =>
        h.log(
          `${e.type} source=${e.source} depth=${e.depth} reason=${e.reason ?? '-'}`,
        ),
      );
      h.button('Type 09:00', () => type(h, '2024-03-15 09:00'));
      h.button('Clear', () => h.el.clear());
    },
  },
  'DATE-A25-F11': {
    title: 'Programmatic updates vs user events',
    behaviour:
      'Setting the value property is silent; setZoneInstant and clear() are tagged by source; typing is a user edit.',
    props: march(),
    setup: (h) => {
      listen(h, 'value-change');
      h.button('Set property', () => {
        h.el.value = '2024-03-16T10:00:00Z';
      });
      h.button('Clear()', () => h.el.clear());
      h.button('Type 08:00', () => type(h, '2024-03-15 08:00'));
    },
  },
  'DATE-A25-F12': {
    title: 'Imperative open() and close()',
    behaviour:
      'show() and hide() open and close the panel; isOpen() reports it.',
    props: popup(),
    setup: (h) => {
      h.button('show()', () => h.el.show());
      h.button('hide()', () => h.el.hide());
      h.button('hide without committing', () => h.el.hide({ commit: false }));
      readout(h, 'isOpen', () => String(h.el.isOpen()));
    },
  },
  'DATE-A25-F13': {
    title: 'Imperative focus() with target parts',
    behaviour:
      'focusPart moves focus to the input, the calendar, or the Today button.',
    props: popup({ open: true }),
    setup: (h) => {
      for (const t of ['input', 'calendar', 'today'] as const)
        h.button(`focus ${t}`, () => {
          h.log(`${t}: ${h.el.focusPart(t)}`);
        });
    },
  },
  'DATE-A25-F14': {
    title: 'Imperative clear()',
    behaviour: 'clear() empties the value and raises value-change once.',
    props: march(),
    setup: (h) => {
      listen(h, 'value-change');
      h.button('clear()', () => h.el.clear());
    },
  },
  'DATE-A25-F15': {
    title: 'Imperative setView()',
    behaviour:
      'setView changes the view, getView reads it, and views outside the allowed set are refused.',
    props: march({ display: 'inline', maxView: 'year' }),
    setup: (h) => {
      h.button('setView month', () => h.log(`month: ${h.el.setView('month')}`));
      h.button('setView decade', () =>
        h.log(`decade: ${h.el.setView('decade')}`),
      );
      readout(h, 'getView', () => h.el.getView());
    },
  },
  'DATE-A25-F16': {
    title: 'Imperative navigateTo()',
    behaviour: 'navigateTo moves the panel; clamp keeps it inside min and max.',
    props: march({ display: 'inline', min: '2024-01-01', max: '2024-06-30' }),
    setup: (h) => {
      listen(h, 'navigation');
      h.button('Free: 2025-01', () => h.el.navigateTo(Date.UTC(2025, 0, 5)));
      h.button('Clamped: 2025-01', () =>
        h.el.navigateTo(Date.UTC(2025, 0, 5), { clamp: true }),
      );
    },
  },
  'DATE-A25-F17': {
    title: 'Imperative validate()',
    behaviour:
      'validate returns valid, error and details; reveal shows the message like a submit would.',
    props: march({ required: true, defaultValue: undefined }),
    setup: (h) => {
      const out = h.note('Result', 'not run');
      h.button('validate()', () => {
        out.textContent = `Result: ${JSON.stringify(h.el.validate())}`;
      });
      h.button('validate({ reveal })', () => {
        out.textContent = `Result: ${JSON.stringify(h.el.validate({ reveal: true }))}`;
      });
    },
  },
  'DATE-A25-F18': {
    title: 'Cancellable before-open and before-close',
    behaviour:
      'With the guard on, opening and closing are cancelled by preventDefault.',
    props: popup(),
    setup: (h) => {
      let guard = false;
      h.el.addEventListener('war-before-open', (e) => {
        if (guard) e.preventDefault();
      });
      h.el.addEventListener('war-before-close', (e) => {
        if (guard) e.preventDefault();
      });
      h.button('Open', () => h.el.show());
      h.button('Close', () => h.el.hide());
      h.button('Toggle guard', () => {
        guard = !guard;
        h.log(`guard ${guard}`);
      });
      readout(h, 'isOpen', () => String(h.el.isOpen()));
    },
  },
  'DATE-A25-F22': {
    title: 'Vanilla subscription API: on, off, once',
    behaviour:
      'subscribe, subscribeOnce, unsubscribe and an abort signal control handlers.',
    props: march(),
    setup: (h) => {
      const handler = () => h.log('value-change handler');
      let off = h.el.subscribe('value-change', handler);
      h.el.subscribeOnce('value-change', () => h.log('once handler'));
      const abort = new AbortController();
      h.el.subscribe('value-change', () => h.log('abortable handler'), {
        signal: abort.signal,
      });
      h.button('Type 07:00', () => type(h, '2024-03-15 07:00'));
      h.button('Type 06:00', () => type(h, '2024-03-15 06:00'));
      h.button('Unsubscribe', () => {
        off();
        h.el.unsubscribe('value-change', handler);
      });
      h.button('Abort', () => abort.abort());
      h.button('Resubscribe', () => {
        off = h.el.subscribe('value-change', handler);
      });
    },
  },
  'DATE-A25-F23': {
    title: 'Documented event ordering',
    behaviour:
      'The recorded order for a typed change is value-input, then value-change.',
    props: march(),
    setup: (h) => {
      const out = h.note('Order', '');
      h.button('Type 05:00', () => {
        h.el.hub.order.length = 0;
        type(h, '2024-03-15 05:00');
        out.textContent = `Order: ${h.el.hub.order.join(' > ')}`;
      });
    },
  },
  'DATE-A25-F24': {
    title: 'Re-entrancy: calling methods inside handlers',
    behaviour:
      'A handler may call setView; nested events report a larger depth.',
    props: march({ display: 'inline' }),
    setup: (h) => {
      h.el.subscribe('value-change', () => h.el.setView('month'));
      h.el.subscribe('view-change', (e) =>
        h.log(`view-change depth=${e.depth}`),
      );
      h.button('Type 04:00', () => type(h, '2024-03-15 04:00'));
    },
  },
  'DATE-A25-F25': {
    title: 'Controlled mode: parent rejects values',
    behaviour:
      'The parent keeps the value; edits it dislikes are put back, edits it accepts are applied.',
    props: march({ value: '2024-03-15T10:00:00Z' }),
    setup: (h) => {
      h.el.addEventListener('war-value-change', (e) => {
        const next = (e as CustomEvent<{ value: string }>).detail.value;
        const ok = String(next).startsWith('2024-03-15');
        h.log(ok ? `accepted ${next}` : `rejected ${next}`);
        if (ok) h.el.value = String(next);
      });
      h.button('Type same day 09:00', () => type(h, '2024-03-15 09:00'));
      h.button('Type next day', () => type(h, '2024-03-16 09:00'));
    },
  },
  'DATE-A25-F26': {
    title: 'Typed event catalogue',
    behaviour:
      'The catalogue lists every event name the typed subscribe() accepts.',
    props: march(),
    setup: (h) => {
      h.note('Events', warDateTimeEventNames.join(', '));
    },
  },
  'DATE-A25-F27': {
    title: 'Events when disabled and read only',
    behaviour:
      'A disabled picker cannot be opened; a read-only one shows its value but refuses typing.',
    props: popup(),
    setup: (h) => {
      h.button('Disable', () => {
        h.el.disabled = true;
      });
      h.button('Read only', () => {
        h.el.disabled = false;
        h.el.readonly = true;
      });
      h.button('Enable', () => {
        h.el.disabled = false;
        h.el.readonly = false;
      });
      h.button('show()', () => h.el.show());
      listen(h, 'open-change', 'value-change');
      readout(h, 'isOpen', () => String(h.el.isOpen()));
    },
  },
};
