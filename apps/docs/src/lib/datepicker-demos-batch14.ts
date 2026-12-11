import type { Feature } from './datetime-feature.js';

const now = () => Date.UTC(2024, 2, 15, 10, 0);

export const batch14Demos: Record<string, Feature> = {
  'DATE-A07-F12': {
    title: 'Clock-face (analog dial) entry',
    behaviour:
      'A circular dial picks the hour first (0-11 outer ring, 12-23 inner ring in 24-hour mode), then the minutes. The hand follows the pointer while dragging, minutes snap to minuteStep and blocked positions are muted.',
    props: {
      mode: 'datetime',
      isoFormat: 'local',
      format: 'yyyy-MM-dd HH:mm',
      display: 'inline',
      timePresentation: 'clock',
      hourCycle: 'h23',
      clockAutoAdvance: true,
      minuteStep: 5,
      defaultValue: '2024-03-15T10:00',
      now,
    },
    setup: (h) => {
      h.el.addEventListener('war-view-change', (e: Event) => {
        h.log(`view ${(e as CustomEvent<{ view: string }>).detail.view}`);
      });
      for (const c of ['h12', 'h23'])
        h.button(c, () => {
          h.el.hourCycle = c;
        });
      h.button('toggle auto-advance', () => {
        h.el.clockAutoAdvance = !h.el.clockAutoAdvance;
      });
    },
  },
  'DATE-A07-F19': {
    title: 'Time range on a single day',
    behaviour:
      'Two linked time columns pick a start and an end. The end cannot precede the start unless allowOvernight is on, and options that would break minDuration or maxDuration are disabled.',
    props: {
      mode: 'time',
      display: 'inline',
      timeRange: true,
      timeRangeValue: { start: '09:00', end: '17:30' },
      minuteStep: 30,
      minDuration: 30,
      now,
    },
    setup: (h) => {
      h.el.addEventListener('war-range-change', (e: Event) => {
        h.log(JSON.stringify((e as CustomEvent).detail));
      });
      h.button('toggle overnight', () => {
        h.el.allowOvernight = !h.el.allowOvernight;
      });
      for (const m of [30, 60, 240])
        h.button(`maxDuration ${m}`, () => {
          h.el.maxDuration = m;
        });
    },
  },
  'DATE-A04-F22': {
    title: 'Continuous vertical scrolling calendar',
    behaviour:
      'scrollMode=continuous replaces paged navigation with an endless vertical list of months. Only the months near the viewport are rendered; sticky headers keep the month name visible and the visible range is reported.',
    props: {
      mode: 'date',
      display: 'inline',
      scrollMode: 'continuous',
      scrollHeight: 400,
      stickyMonthHeaders: true,
      viewDate: 1710460800000,
      today: 1710460800000,
    },
    setup: (h) => {
      h.el.addEventListener('war-visible-range-change', (e: Event) => {
        const d = (e as CustomEvent<{ start: string; end: string }>).detail;
        h.log(`visible ${d.start} .. ${d.end}`);
      });
      for (const m of ['paged', 'continuous'])
        h.button(m, () => {
          h.el.scrollMode = m;
        });
      h.button('toggle sticky headers', () => {
        h.el.stickyMonthHeaders = !h.el.stickyMonthHeaders;
      });
      for (const px of [300, 400, 520])
        h.button(`height ${px}`, () => {
          h.el.scrollHeight = px;
        });
    },
  },
  'DATE-A17-F07': {
    title: 'Vertical continuous month scroll',
    behaviour:
      'mobileNavigation=vertical-scroll stacks months vertically in a lazily rendered list with sticky headers, and scrollToDate() moves smoothly to the requested month.',
    props: {
      mode: 'date',
      display: 'inline',
      mobileNavigation: 'vertical-scroll',
      scrollMonthsBuffer: 2,
      viewDate: 1710460800000,
      today: 1710460800000,
    },
    setup: (h) => {
      for (const m of ['swipe', 'vertical-scroll'])
        h.button(m, () => {
          h.el.mobileNavigation = m;
        });
      h.button('Jump to 2025-01', () => {
        (h.el as unknown as { scrollToDate(d: string): void }).scrollToDate(
          '2025-01-15',
        );
      });
    },
  },
  'DATE-A04-F23': {
    title: 'Virtualized continuous scroll with scroll-to-date',
    behaviour:
      'Only the months near the viewport are mounted (overscanMonths extra on each side); the counter shows how many. scrollToDate jumps to a month smoothly or instantly. With virtualization off, 240 months are mounted.',
    props: {
      mode: 'date',
      display: 'inline',
      scrollMode: 'continuous',
      virtualization: true,
      overscanMonths: 2,
      viewDate: 1710460800000,
      today: 1710460800000,
    },
    setup: (h) => {
      const counter = document.createElement('output');
      counter.setAttribute('aria-label', 'Rendered months');
      const count = () => {
        counter.textContent = `mounted: ${h.el.shadowRoot?.querySelectorAll('.scroll-month').length ?? 0}`;
      };
      h.el.addEventListener('war-visible-range-change', count);
      void h.el.updateComplete.then(count);
      h.log('');
      h.button('virtualization on/off', () => {
        h.el.virtualization = !h.el.virtualization;
        void h.el.updateComplete.then(count);
      });
      for (const b of ['smooth', 'instant'])
        h.button(b, () => {
          h.el.scrollBehavior = b;
        });
      h.button('Go 2030-06', () => {
        (h.el as unknown as { scrollToDate(d: string): void }).scrollToDate(
          '2030-06-15',
        );
      });
      h.el.after(counter);
    },
  },
  'DATE-A21-F22': {
    title: 'Typed event map for TypeScript',
    behaviour:
      'WarDateTimePickerEventMap types addEventListener on the element, so event.detail.previousValue needs no cast. The sample below is the handler a TypeScript app writes.',
    props: {
      mode: 'date',
      display: 'inline',
      defaultValue: '2024-03-15',
      viewDate: 1710460800000,
      today: 1710460800000,
    },
    setup: (h) => {
      const sample = document.createElement('pre');
      sample.setAttribute('aria-label', 'Typed handler sample');
      const show = (type: string) => {
        sample.textContent = `el.addEventListener('${type}', (event) => {\n  event.detail; // typed by WarDateTimePickerEventMap['${type}']\n});`;
      };
      show('war-value-change');
      h.el.after(sample);
      h.el.addEventListener('war-value-change', (event) => {
        h.log(`previous ${String(event.detail.previousValue)}`);
      });
      for (const t of ['war-value-change', 'war-invalid', 'war-dates-change'])
        h.button(t, () => {
          show(t);
        });
    },
  },
};
