import type { Feature } from './datetime-feature.js';

const base = {
  defaultValue: '2024-03-15',
  viewDate: 1710460800000,
  today: 1710460800000,
};
const log = (
  h: Parameters<NonNullable<Feature['setup']>>[0],
  names: string[],
) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(name);
      void e;
    });
};

export const batch7Demos: Record<string, Feature> = {
  'DATE-A21-F09': {
    title: 'Event source attribution',
    behaviour:
      'value-change reports source "selection" for a click and "api" for setValue; the log shows which.',
    props: base,
    setup: (h) => {
      h.el.addEventListener('war-value-change', (e) =>
        h.log(`source ${(e as CustomEvent<{ source: string }>).detail.source}`),
      );
      h.button('setValue', () => void h.el.setValue('2024-03-01'));
    },
  },
  'DATE-A21-F16': {
    title: 'Async before-change confirmation',
    behaviour:
      'Click a day: the change is held (data-confirming) until you press Approve or Reject; Reject leaves the value alone.',
    props: base,
    setup: (h) => {
      let settle: ((ok: boolean) => void) | undefined;
      h.el.addEventListener('war-before-selection-change', (e) => {
        (
          e as CustomEvent<{ waitUntil: (p: Promise<boolean>) => void }>
        ).detail.waitUntil(
          new Promise<boolean>((resolve) => {
            settle = resolve;
          }),
        );
      });
      h.button('Approve', () => settle?.(true));
      h.button('Reject', () => settle?.(false));
    },
  },
  'DATE-A21-F18': {
    title: 'Documented event ordering',
    behaviour:
      'Pick a day: the log shows the guaranteed order of the events the picker emits.',
    props: { ...base, debug: true },
    setup: (h) => {
      log(h, ['before-selection-change', 'value-change', 'open-change']);
      h.button('Show eventLog', () =>
        h.log(h.el.eventLog.map((x) => x.name).join(' > ')),
      );
    },
  },
  'DATE-A21-F21': {
    title: 'Listener registration and disposal',
    behaviour:
      'A listener added with an AbortSignal stops when "Dispose" aborts it.',
    props: base,
    setup: (h) => {
      const ctl = new AbortController();
      h.el.addEventListener('war-value-change', () => h.log('heard'), {
        signal: ctl.signal,
      });
      h.button('Dispose', () => ctl.abort());
    },
  },
  'DATE-A21-F25': {
    title: 'Debug event inspector mode',
    behaviour:
      'With debug on, every emitted event is recorded in eventLog; debugFilter limits which ones.',
    props: { ...base, debug: true, debugFilter: ['value-change'] },
    setup: (h) =>
      h.button('Show eventLog', () =>
        h.log(JSON.stringify(h.el.eventLog.map((x) => x.name))),
      ),
  },
  'DATE-A15-F11': {
    title: 'Tab order and focus containment inside the popup',
    behaviour:
      'With modalPopup the open popup is modal: focus moves into the grid and the page behind is dimmed.',
    props: { ...base, display: 'popup', modalPopup: true },
    setup: (h) => h.button('Open', () => h.el.show()),
  },
  'DATE-A19-F26': {
    title: 'State theming tokens',
    behaviour:
      'Status colours come from --war-color-danger/warning/success; change them on the page to retheme.',
    props: { ...base, status: 'error', statusMessage: 'Themed with tokens.' },
  },
  'DATE-A19-F27': {
    title: 'Forced colours and reduced motion for states',
    behaviour:
      'Under forced-colors the states use system colours, and popup animation is off with prefers-reduced-motion.',
    props: { ...base, highContrast: true, popupAnimation: 'fade' },
  },
};
