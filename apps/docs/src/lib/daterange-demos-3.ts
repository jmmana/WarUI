import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const today = 1710460800000; // 2024-03-15, a Friday
const DAY = 86_400_000;
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: today,
  today,
  ...extra,
});
const rolling = ['last:7:day', 'last:14:day', 'last:30:day', 'last:90:day'];
const popup = (extra: Record<string, unknown> = {}) =>
  range({ display: 'popup', ...extra });
const watch = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const openButton = (h: Harness) => {
  h.button('Open', () => h.el.show());
};
/** A dashed box acting as the collision boundary, with the field in a corner. */
const boxed = (h: Harness, justify: string, align: string): HTMLElement => {
  const box = h.doc.createElement('div');
  box.style.cssText = `display:flex;width:100%;min-width:640px;height:520px;border:1px dashed;justify-content:${justify};align-items:${align}`;
  h.el.replaceWith(box);
  box.append(h.el);
  h.el.collisionBoundary = box;
  h.el.addEventListener('war-placement-change', (e) => {
    h.log(
      `placement ${(e as CustomEvent<{ placement: string }>).detail.placement}`,
    );
  });
  return box;
};

const day = (n: number) => `2024-03-${String(n).padStart(2, '0')}`;
const fare = (date: Date) => 60 + ((date.getUTCDate() * 7) % 40);

export const rangeDemos3: Record<string, Feature> = {
  // ---- A09 presets -------------------------------------------------------
  'DATE-A09-F05': {
    title: 'Custom Static Preset Definitions',
    behaviour:
      'Built-in expressions sit beside a preset with its own label and fixed dates (Spring campaign).',
    props: range({
      presets: [
        'today',
        'last:7:day',
        {
          id: 'spring',
          label: 'Spring campaign',
          resolve: () => ({ start: day(1), end: day(29) }),
        },
      ],
    }),
  },
  'DATE-A09-F06': {
    title: 'Relative-Expression Presets',
    behaviour:
      'Presets written as expressions (last:14:day, previous:month) are resolved against the reference day.',
    props: range({
      presets: [
        { id: 'last:14:day', label: 'Last 14 days' },
        { id: 'previous:month', label: 'Previous month' },
        { id: 'todate:year', label: 'Year to date' },
      ],
    }),
  },
  'DATE-A09-F07': {
    title: 'Function-Based Presets',
    behaviour:
      'The preset computes its range with a function: the last five business days, skipping weekends.',
    props: range({
      presets: [
        {
          id: 'business',
          label: 'Last 5 business days',
          resolve: (isoToday: string) => {
            let cursor = Date.parse(`${isoToday}T00:00:00Z`);
            const days: number[] = [];
            while (days.length < 5) {
              const weekday = new Date(cursor).getUTCDay();
              if (weekday !== 0 && weekday !== 6) days.unshift(cursor);
              cursor -= DAY;
            }
            const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
            return { start: iso(days[0]!), end: iso(days[4]!) };
          },
        },
      ],
    }),
    script: `picker.presets = [{ id: 'business', label: 'Last 5 business days',
  resolve: (today) => lastBusinessDays(today, 5) }];`,
  },
  'DATE-A09-F08': {
    title: 'Evaluate Presets at Open Time',
    behaviour:
      'Presets are resolved against the reference day each time they are used; move it forward and the same preset gives new dates.',
    props: range({
      presets: [
        {
          id: 'sofar',
          label: 'This month so far',
          resolve: (isoToday: string) => ({
            start: `${isoToday.slice(0, 8)}01`,
            end: isoToday,
          }),
        },
        'last:7:day',
      ],
    }),
    setup: (h) => {
      h.button('Advance reference day by 7 days', () => {
        h.el.today = (h.el.today as number) + 7 * DAY;
        h.log(
          `today = ${new Date(h.el.today as number).toISOString().slice(0, 10)}`,
        );
      });
    },
  },
  'DATE-A09-F09': {
    title: 'Time-Zone-Aware Preset Resolution',
    behaviour:
      'At 20:00 UTC it is already the next day in Tokyo, so the Today preset changes with the zone.',
    props: range({
      presets: ['today', 'last:7:day'],
      today: Date.UTC(2024, 2, 15, 20),
      mode: 'datetime',
      timeZone: 'UTC',
    }),
    setup: (h) => {
      for (const zone of ['UTC', 'Asia/Tokyo', 'America/Los_Angeles'])
        h.button(zone, () => {
          h.el.timeZone = zone;
        });
    },
  },
  'DATE-A09-F10': {
    title: 'Fiscal Calendar Presets',
    behaviour:
      'Fiscal year and quarter presets follow the configured fiscal year start (April).',
    props: range({
      presets: ['fiscal:quarter', 'fiscal:year', 'this:year'],
      fiscalYearStartMonth: 4,
    }),
    setup: (h) => {
      for (const month of [1, 4, 7, 10])
        h.button(`Fiscal year starts month ${month}`, () => {
          h.el.fiscalYearStartMonth = month;
        });
    },
  },
  'DATE-A09-F16': {
    title: 'Rolling Preset Binding',
    behaviour:
      'The value is kept as the expression (relative) and rolls forward with the reference day.',
    props: range({ presets: rolling, presetValueMode: 'relative' }),
    setup: (h) => {
      watch(h, 'value-change');
      h.button('Next day arrives', () => {
        h.el.today = (h.el.today as number) + DAY;
      });
    },
  },
  'DATE-A09-F18': {
    title: 'Constraint-Aware Presets (min, max, disabled dates)',
    behaviour:
      'A preset whose range would include a blocked day is disabled; the 30-day one is blocked by March 1.',
    props: range({
      presets: ['last:3:day', 'last:30:day'],
      disabledDates: [day(1)],
    }),
  },
  'DATE-A09-F20': {
    title: 'Grouped Presets with Headings',
    behaviour: 'Presets that share a group are listed under one heading.',
    props: range({
      presetLayout: 'side',
      presets: [
        { id: 'last:7:day', group: 'Rolling' },
        { id: 'last:30:day', group: 'Rolling' },
        { id: 'this:month', group: 'Calendar' },
        { id: 'previous:month', group: 'Calendar' },
        { id: 'fiscal:quarter', group: 'Fiscal' },
      ],
    }),
  },
  'DATE-A09-F21': {
    title: 'Keyboard Navigation of Presets',
    behaviour:
      'Focus the preset list and move with the arrow keys; Enter or Space applies the focused preset.',
    props: range({ presets: rolling, presetLayout: 'side' }),
  },
  'DATE-A09-F22': {
    title: 'Preset Accelerator Shortcuts',
    behaviour:
      'While the preset list has focus, W applies the 7-day preset and M the 30-day one.',
    props: range({
      presetLayout: 'side',
      presets: [
        { id: 'last:7:day', key: 'w' },
        { id: 'last:30:day', key: 'm' },
      ],
    }),
  },
  'DATE-A09-F25': {
    title: 'Localized Labels and Range Descriptions',
    behaviour:
      'Preset labels follow the locale and the week starts on Monday; switch the locale.',
    props: range({ presets: ['this:week', 'last:7:day'], locale: 'es-ES' }),
    setup: (h) => {
      for (const locale of ['es-ES', 'de-DE', 'en-US', 'ja-JP'])
        h.button(locale, () => {
          h.el.locale = locale;
        });
    },
  },
  'DATE-A09-F28': {
    title: 'Preset Configuration Validation and Dev Diagnostics',
    behaviour:
      'A preset with an expression that cannot be resolved (bogus:1:day) is shown disabled instead of throwing.',
    props: range({ presets: ['last:7:day', 'bogus:1:day'] }),
  },

  // ---- A11 popup ---------------------------------------------------------
  'DATE-A11-F01': {
    title: 'Inline presentation',
    behaviour:
      'The calendar is always visible in the page (two months), with no popup and no trigger.',
    props: range({
      display: 'inline',
      numberOfMonths: 2,
      defaultRangeValue: { start: day(4), end: day(10) },
    }),
  },
  'DATE-A11-F02': {
    title: 'Popover presentation anchored to the input',
    behaviour:
      'The calendar is a popup anchored to the field; open it with the field or the button.',
    props: popup({ openOnInputClick: true }),
    setup: (h) => {
      watch(h, 'open-change');
      openButton(h);
    },
  },
  'DATE-A11-F03': {
    title: 'Configurable open triggers',
    behaviour:
      'Focus and a click on the text do not open it; only the calendar button or Alt+ArrowDown do.',
    props: popup({
      openOnInputClick: false,
      openOnFocus: false,
      openOnKey: true,
    }),
    setup: (h) => watch(h, 'open-change'),
  },
  'DATE-A11-F04': {
    title: 'Dismissal triggers with close reason',
    behaviour:
      'Escape, an outside click and Tab out all close it; each close is logged. The Helper button is ignored.',
    props: popup({ closeOnTabOut: true, outsideIgnore: '#helper' }),
    setup: (h) => {
      watch(h, 'open-change');
      h.button('Helper', () => h.log('helper clicked')).id = 'helper';
      openButton(h);
    },
  },
  'DATE-A11-F05': {
    title: 'Controlled and uncontrolled open state',
    behaviour:
      'Open, Close and Toggle buttons drive the open property; setting open directly does the same.',
    props: popup(),
    setup: (h) => {
      watch(h, 'open-change');
      h.button('show()', () => h.el.show());
      h.button('hide()', () => h.el.hide());
      h.button('toggle()', () => h.el.toggle());
      h.button('open = true', () => {
        h.el.open = true;
      });
    },
  },
  'DATE-A11-F06': {
    title: 'Close-on-select behaviour',
    behaviour:
      'With closeOnSelect off the popup stays open after the range is complete; use Close.',
    props: popup({ closeOnSelect: false }),
    setup: (h) => {
      watch(h, 'open-change', 'value-change');
      openButton(h);
      h.button('Close', () => h.el.hide());
    },
  },
  'DATE-A11-F07': {
    title: 'Apply/Cancel footer with deferred commit',
    behaviour:
      'In confirm mode the range is only committed when you press Apply; Cancel discards it.',
    props: popup({
      commitMode: 'confirm',
      defaultRangeValue: { start: day(1), end: day(7) },
    }),
    setup: (h) => {
      watch(h, 'value-change');
      openButton(h);
    },
  },
  'DATE-A11-F09': {
    title: 'Focus return on close',
    behaviour:
      'Closing with Escape returns focus to the field; the second button turns that off (noReturnFocus).',
    props: popup(),
    setup: (h) => {
      openButton(h);
      h.button('Toggle noReturnFocus', () => {
        h.el.noReturnFocus = !h.el.noReturnFocus;
        h.log(`noReturnFocus = ${String(h.el.noReturnFocus)}`);
      });
    },
  },
  'DATE-A11-F10': {
    title: 'Placement options',
    behaviour: 'Pick a placement; the popup opens on that side of the field.',
    props: popup({ placement: 'top-start' }),
    setup: (h) => {
      for (const p of ['bottom-start', 'bottom-end', 'top-start', 'top-end'])
        h.button(p, () => {
          h.el.placement = p as typeof h.el.placement;
          h.el.show();
        });
    },
  },
  'DATE-A11-F11': {
    title: 'Collision-aware flipping',
    behaviour:
      'The field sits at the bottom of the box, so the calendar opens upward. Turn flip off to see it overflow.',
    props: popup({ numberOfMonths: 2 }),
    setup: (h) => {
      boxed(h, 'flex-start', 'flex-end');
      h.button('Toggle flip', () => {
        h.el.flip = h.el.flip === false;
      });
      openButton(h);
    },
  },
  'DATE-A11-F12': {
    title: 'Shift and viewport clamping',
    behaviour:
      'Near the right edge the two-month calendar slides inward and keeps the padding from the box.',
    props: popup({
      collisionPadding: 12,
      numberOfMonths: 2,
      panelOrientation: 'horizontal',
    }),
    setup: (h) => {
      boxed(h, 'flex-end', 'flex-start');
      h.button('Toggle shift', () => {
        h.el.shift = h.el.shift === false;
      });
      openButton(h);
    },
  },
  'DATE-A11-F15': {
    title: 'Modal dialog presentation',
    behaviour: 'A modal popup dims the page and traps focus until it closes.',
    props: popup({ modalPopup: true }),
    setup: openButton,
  },
  'DATE-A11-F16': {
    title: 'Bottom-sheet presentation',
    behaviour:
      'The mobile variant opens the calendar as a sheet from the bottom.',
    props: popup({ variant: 'mobile', swipeDismiss: true }),
    setup: openButton,
  },
  'DATE-A11-F17': {
    title: 'Responsive auto presentation',
    behaviour:
      'Below the breakpoint the popup becomes a sheet; the button forces the mobile variant.',
    props: popup({ mobileQuery: '(max-width: 639px)' }),
    setup: (h) => {
      h.button('Force mobile', () => {
        h.el.variant = 'mobile';
      });
      openButton(h);
    },
  },
  'DATE-A11-F18': {
    title: 'Scroll handling strategies',
    behaviour:
      'With scrollPolicy "close" scrolling the page closes the open popup; the others reposition or block.',
    props: popup({ scrollPolicy: 'close' }),
    setup: (h) => {
      watch(h, 'open-change');
      for (const policy of ['reposition', 'close', 'block'])
        h.button(policy, () => {
          h.el.scrollPolicy = policy as 'reposition';
        });
      openButton(h);
    },
  },
  'DATE-A11-F22': {
    title: 'Open/close transitions with reduced motion',
    behaviour:
      'The popup fades in; the toggle switches to noAnimation, which is also what prefers-reduced-motion does.',
    props: popup({ popupAnimation: 'fade' }),
    setup: (h) => {
      h.button('Toggle popup', () => h.el.toggle());
      h.button('Toggle noAnimation', () => {
        h.el.noAnimation = !h.el.noAnimation;
      });
    },
  },
  'DATE-A11-F23': {
    title: 'Cancelable open/close lifecycle events',
    behaviour:
      'A before-open listener cancels the next open; Allow removes the block.',
    props: popup(),
    setup: (h) => {
      let block = true;
      h.el.addEventListener('war-before-open', (e) => {
        h.log(block ? 'before-open cancelled' : 'before-open allowed');
        if (block) e.preventDefault();
      });
      watch(h, 'open-change');
      openButton(h);
      h.button('Allow', () => {
        block = false;
      });
    },
  },
  'DATE-A11-F25': {
    title: 'RTL-aware placement mirroring',
    behaviour: 'In a right-to-left page the popup aligns to the right edge.',
    props: popup({ locale: 'ar-EG', localizedUi: true }),
    setup: (h) => {
      h.el.dir = 'rtl';
      openButton(h);
    },
  },

  // ---- A12 cells, headers and footers -----------------------------------
  'DATE-A12-F01': {
    title: 'Basic Day Cell Template',
    behaviour:
      'Each day shows its number plus a weekday letter below it, drawn by renderDayCell.',
    props: range(),
    setup: (h) => {
      h.el.renderDayCell = ({ date, label }) => {
        const box = h.doc.createElement('span');
        const small = h.doc.createElement('small');
        small.textContent = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][
          date.getUTCDay()
        ]!;
        box.append(label, small);
        return box;
      };
    },
    script: `picker.renderDayCell = ({ date, label }) => label + weekdayLetter(date);`,
  },
  'DATE-A12-F02': {
    title: 'Day Cell Context Object',
    behaviour:
      'The render callback receives the day context; the demo prints its iso and date in the log when you click a day.',
    props: range(),
    setup: (h) => {
      h.el.renderDayCell = (context) => context.label;
      h.el.addEventListener('war-day-click', (e) => {
        const { date } = (e as CustomEvent<{ date: Date }>).detail;
        h.log(date.toISOString().slice(0, 10));
      });
    },
  },
  'DATE-A12-F03': {
    title: 'Custom CSS Classes via Callback',
    behaviour:
      'dayStyle returns a part name and style for chosen days: every 10th is marked.',
    props: range({
      dayStyle: (d: Date) =>
        d.getUTCDate() % 10 === 0
          ? { part: 'special', style: 'font-weight: 700' }
          : undefined,
    }),
  },
  'DATE-A12-F05': {
    title: 'Dot Indicators',
    behaviour: 'Days with events carry a dot; move the dots to the top.',
    props: range({
      dayIndicators: [4, 8, 12, 19, 27].map((n) => ({
        date: day(n),
        label: 'Event',
      })),
    }),
    setup: (h) => {
      for (const position of ['bottom', 'top', 'corner'] as const)
        h.button(`dots ${position}`, () => {
          h.el.indicatorPosition = position;
        });
    },
  },
  'DATE-A12-F06': {
    title: 'Count Badges',
    behaviour:
      'Values above badgeMax show as 99+, while screen readers get the exact number.',
    props: range({
      dayBadges: [
        { date: day(5), value: 1, variant: 'info' },
        { date: day(11), value: 0 },
        { date: day(14), value: 12, variant: 'warning' },
        { date: day(21), value: 120, variant: 'danger' },
      ],
    }),
    setup: (h) => {
      h.button('Hide zero values', () => {
        h.el.hideZeroBadges = true;
      });
    },
  },
  'DATE-A12-F07': {
    title: 'Price Annotations with Locale Formatting',
    behaviour:
      'A fare under each date, formatted with Intl for the chosen locale and read aloud by screen readers.',
    props: range({ numberOfMonths: 2 }),
    setup: (h) => {
      const format = (locale: string) =>
        new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' });
      let money = format('de-DE');
      h.el.renderDayCell = ({ date, label }) => {
        const box = h.doc.createElement('span');
        const small = h.doc.createElement('small');
        small.textContent = money.format(fare(date));
        box.append(label, small);
        return box;
      };
      h.el.getCellDescription = ({ date }) =>
        `Fare ${money.format(fare(date))}`;
      for (const locale of ['de-DE', 'en-US', 'ja-JP'])
        h.button(locale, () => {
          money = format(locale);
          h.el.refreshCells();
        });
    },
  },
  'DATE-A12-F10': {
    title: 'Weekend and Non-Working Day Styling',
    behaviour:
      'Saturdays and Sundays carry a weekend marker; the button turns it off.',
    props: range({ highlightWeekends: true }),
    setup: (h) => {
      h.button('Toggle highlightWeekends', () => {
        h.el.highlightWeekends = !h.el.highlightWeekends;
      });
    },
  },
  'DATE-A12-F13': {
    title: 'Cell-Level ARIA Label Override',
    behaviour:
      'getCellDescription adds a spoken description to each day, here the fare.',
    props: range(),
    setup: (h) => {
      h.el.getCellDescription = ({ date }) => `Fare ${fare(date)} dollars`;
      h.note('Description', 'Fare is appended to the cell description');
    },
  },
  'DATE-A12-F15': {
    title: 'Weekday Header Template',
    behaviour:
      'The weekday header changes between narrow, short and long labels.',
    props: range(),
    setup: (h) => {
      for (const format of ['narrow', 'short', 'long'])
        h.button(`weekdayFormat = ${format}`, () => {
          h.el.weekdayFormat = format as 'short';
        });
    },
  },
  'DATE-A12-F18': {
    title: 'Calendar Footer and Selection Summary Slot',
    behaviour:
      'A summary under the calendar states the length of the selected range.',
    props: range({
      rangeSummary: true,
      defaultRangeValue: { start: day(4), end: day(10) },
    }),
  },
  'DATE-A12-F19': {
    title: 'Week Number Column Template',
    behaviour:
      'Week numbers are shown in a column; clicking one logs the week and its seven dates.',
    props: range({
      showWeekNumbers: true,
      weekNumbering: 'iso',
      selectWeekOnWeekNumberClick: true,
    }),
    setup: (h) => {
      h.el.addEventListener('war-week-number-click', (e) => {
        const { weekNumber, dates } = (
          e as CustomEvent<{ weekNumber: number; dates: Date[] }>
        ).detail;
        h.log(`week ${weekNumber}: ${dates.length} days`);
      });
    },
  },
  'DATE-A12-F20': {
    title: 'Disabled-Day Reason Annotations',
    behaviour: 'Hover or focus March 8: the reason it is blocked is shown.',
    props: range({
      disabledDates: [day(8)],
      showDisabledReason: true,
    }),
  },
};
