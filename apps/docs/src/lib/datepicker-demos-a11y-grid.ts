import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => Date.UTC(2024, 2, 21, 12);

/** The days of the grid that Tab can reach. */
const tabStops = (h: Harness): string[] =>
  [
    ...(h.el.shadowRoot?.querySelectorAll<HTMLElement>(
      '[data-day][tabindex="0"]',
    ) ?? []),
  ].map((cell) => cell.dataset.day!);

/** Logs every key with the day that has the focus after it. */
function logKeys(h: Harness): void {
  h.el.addEventListener('keydown', (event) => {
    const { key, shiftKey } = event;
    setTimeout(() => {
      const cell = h.el.shadowRoot?.activeElement as HTMLElement | null;
      if (cell?.dataset.day)
        h.log(`${shiftKey ? 'Shift+' : ''}${key} → ${cell.dataset.day}`);
    }, 50);
  });
}

/** Keyboard grid and selected-state demos (DATE-A16). */
export const a11yGridDemos: Record<string, Feature> = {
  'DATE-A16-F06': {
    title: 'Roving tabindex',
    behaviour:
      'Tab into the grid and use the arrows, Home, End and Page keys: the log shows the key and the day. Only one day is in the tab order, even when min leaves it disabled.',
    props: { now },
    controls: [
      {
        name: 'min',
        label: 'min',
        type: 'select',
        default: '2024-03-04',
        options: [
          { value: '2024-03-04', label: '4 March 2024' },
          { value: '2024-03-28', label: '28 March 2024' },
        ],
      },
    ],
    setup: (h) => {
      logKeys(h);
      h.button('show tab stops', () =>
        h.log(`tabindex="0": ${tabStops(h).join(', ')}`),
      );
    },
  },
  'DATE-A16-F07': {
    title: 'Selected and today states',
    behaviour:
      'The selected day has aria-selected and is bold; today has aria-current="date" and a ring. Turning the today marker off keeps aria-current.',
    props: { now },
    controls: [
      {
        name: 'showTodayIndicator',
        label: 'Highlight today',
        type: 'checkbox',
        default: true,
      },
      {
        name: 'defaultValue',
        label: 'Selected date',
        type: 'select',
        default: '2024-03-15',
        options: [
          { value: '2024-03-15', label: '15 March 2024' },
          { value: '2024-03-21', label: '21 March 2024 (today)' },
        ],
      },
    ],
    setup: (h) =>
      h.button('read attributes', () => {
        for (const cell of h.el.shadowRoot?.querySelectorAll<HTMLElement>(
          '[aria-selected="true"], [aria-current]',
        ) ?? [])
          h.log(
            `${cell.dataset.day}: aria-selected ${cell.getAttribute('aria-selected')}, aria-current ${cell.getAttribute('aria-current') ?? 'none'}`,
          );
      }),
  },
};
