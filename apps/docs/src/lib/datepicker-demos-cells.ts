import type { Feature } from './datetime-feature.js';

const day = (n: number) => `2024-03-${String(n).padStart(2, '0')}`;
const categories = [
  { id: 'school', label: 'School', color: '#b45309' },
  { id: 'work', label: 'Work', color: '#1d4ed8' },
  { id: 'sport', label: 'Sport', color: '#15803d' },
];

export const cellDemos: Record<string, Feature> = {
  'DATE-A10-F02': {
    title: 'Day cell render function',
    behaviour:
      'Each click on a day adds to its counter; Reset clears them through refreshCells().',
    setup: (h) => {
      const clicks = new Map<string, number>();
      h.el.renderDayCell = ({ iso, label }) =>
        clicks.has(iso) ? label + '·' + clicks.get(iso) : label;
      h.el.addEventListener('war-day-click', (e) => {
        const { date } = (e as CustomEvent<{ date: Date }>).detail;
        const iso = date.toISOString().slice(0, 10);
        clicks.set(iso, (clicks.get(iso) ?? 0) + 1);
        h.el.refreshCells();
      });
      h.button('Reset counters', () => {
        clicks.clear();
        h.el.refreshCells();
      });
    },
    script: `const clicks = new Map();
picker.renderDayCell = ({ iso, label }) =>
  clicks.has(iso) ? label + '·' + clicks.get(iso) : label;
// after changing the map:
picker.refreshCells();`,
  },
  'DATE-A10-F06': {
    title: 'Event dot indicators',
    behaviour: 'Days with events carry a dot; move the dots to the top.',
    props: {
      dayIndicators: [4, 8, 12, 19, 27].map((n) => ({
        date: day(n),
        label: 'Meeting',
      })),
    },
    setup: (h) => {
      h.button('Dots on top', () => {
        h.el.indicatorPosition = 'top';
      });
    },
  },
  'DATE-A10-F07': {
    title: 'Count badges on cells',
    behaviour:
      'Values above badgeMax show as 99+, while screen readers get the exact number.',
    props: {
      dayBadges: [
        { date: day(5), value: 1, variant: 'info' },
        { date: day(11), value: 0 },
        { date: day(14), value: 12, variant: 'warning' },
        { date: day(21), value: 120, variant: 'danger' },
      ],
    },
    setup: (h) => {
      h.button('Hide zero values', () => {
        h.el.hideZeroBadges = true;
      });
    },
  },
  'DATE-A10-F08': {
    title: 'Multi-category indicators with overflow',
    behaviour:
      'At most maxIndicators dots in category order, then +N; hide the sport category.',
    props: {
      indicatorCategories: categories,
      maxIndicators: 2,
      dayIndicators: ['sport', 'school', 'work', 'sport', 'work', 'school'].map(
        (category) => ({ date: day(14), category }),
      ),
    },
    setup: (h) => {
      h.button('Hide sport', () => {
        h.el.indicatorCategories = categories.slice(0, 2);
      });
    },
  },
  'DATE-A22-F14': {
    title: 'Cell content slot and render function',
    behaviour:
      'A price under each date, described to screen readers; or let a slotted child replace March 21.',
    setup: (h) => {
      const price = (date: Date) => 60 + ((date.getUTCDate() * 7) % 40);
      h.el.renderDayCell = ({ date, label }) => {
        const box = h.doc.createElement('span');
        const small = h.doc.createElement('small');
        small.textContent = `$${price(date)}`;
        small.style.display = 'block';
        small.style.fontSize = '0.6em';
        box.append(label, small);
        return box;
      };
      h.el.getCellDescription = ({ date }) => `Fare $${price(date)}`;
      h.button('Slotted content', () => {
        const star = h.doc.createElement('b');
        star.slot = 'day-2024-03-21';
        star.textContent = 'Deal';
        h.el.renderDayCell = undefined;
        h.el.append(star);
        h.el.refreshCells();
      });
    },
    script: `picker.renderDayCell = ({ date, label }) => label + ' $' + price(date);
picker.getCellDescription = ({ date }) => 'Fare $' + price(date);
// or, without code: <b slot="day-2024-03-21">Deal</b>`,
  },
};
