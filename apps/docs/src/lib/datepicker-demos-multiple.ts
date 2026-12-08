import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';
import { inForm } from './datetime-feature.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const multiple = (extra: Record<string, unknown> = {}) => ({
  selection: 'multiple',
  defaultValue: undefined,
  viewDate: Date.UTC(2024, 2, 15),
  ...extra,
});

export const multipleDemos: Record<string, Feature> = {
  'DATE-A05-F03': {
    title: 'Toggle-deselect',
    behaviour:
      'Click the selected day again to clear it. In multiple selection a second click removes only that day.',
    props: { allowDeselect: true },
    setup: (h) => {
      watch(h, ['value-change', 'dates-change']);
      h.button('Toggle allowDeselect', () => {
        h.el.allowDeselect = !h.el.allowDeselect;
      });
      h.button('Multiple selection', () => {
        h.el.selection = 'multiple';
        h.el.setSelectedDates(['2024-03-12', '2024-03-15']);
      });
    },
  },
  'DATE-A05-F05': {
    title: 'Maximum selection count',
    behaviour:
      'Pick up to three days. A fourth is refused (block), or drops the oldest pick (replace-oldest).',
    props: multiple({ maxSelections: 3 }),
    setup: (h) => {
      watch(h, ['dates-change', 'max-selections-reached']);
      h.button('Switch behaviour', () => {
        h.el.maxSelectionsBehavior =
          h.el.maxSelectionsBehavior === 'replace-oldest'
            ? 'block'
            : 'replace-oldest';
        h.log(`maxSelectionsBehavior ${h.el.maxSelectionsBehavior}`);
      });
    },
  },
  'DATE-A05-F06': {
    title: 'Multiple-mode value serialization',
    behaviour:
      'Pick days out of order: the value is a sorted array without duplicates, or keeps the pick order.',
    props: multiple(),
    setup: (h) => {
      const show = () => {
        h.log(JSON.stringify(h.el.getSelectedValues()));
      };
      h.el.addEventListener('war-dates-change', show);
      h.button('Toggle pick order', () => {
        h.el.selectionOrder =
          h.el.selectionOrder === 'pick-order' ? 'chronological' : 'pick-order';
        show();
      });
      h.button('Epoch values', () => {
        h.el.valueType = h.el.valueType === 'epoch' ? 'iso' : 'epoch';
        show();
      });
    },
  },
  'DATE-A05-F16': {
    title: 'Shift-click range selection',
    behaviour:
      'Click March 10, then Shift-click March 14: all five days are added. Disabled days are skipped.',
    props: multiple({
      modifierSelection: true,
      disabledDates: ['2024-03-12'],
    }),
    setup: (h) => watch(h, ['dates-change']),
  },
  'DATE-A05-F17': {
    title: 'Ctrl/Cmd-click additive selection',
    behaviour:
      'With allowModifierUpgrade on, Ctrl-click (Cmd on macOS) in single selection switches to multiple.',
    props: { modifierSelection: true },
    setup: (h) => {
      watch(h, ['selection-mode-change', 'dates-change']);
      h.button('Allow upgrade', () => {
        h.el.allowModifierUpgrade = true;
        h.log('allowModifierUpgrade true');
      });
    },
  },
  'DATE-A05-F18': {
    title: 'Keyboard modifier selection',
    behaviour:
      'Focus a day: Shift+Arrow extends the selection, Ctrl+Arrow only moves, Ctrl+Space toggles the focused day.',
    props: multiple({ modifierSelection: true }),
    setup: (h) => watch(h, ['dates-change']),
  },
  'DATE-A05-F20': {
    title: 'Cancelable beforeSelectionChange',
    behaviour: 'Weekends are vetoed with preventDefault before they apply.',
    props: multiple(),
    setup: (h) => {
      h.el.addEventListener('war-before-selection-change', (e) => {
        const { value, source } = (e as CustomEvent).detail as {
          value: string[];
          source: string;
        };
        const weekend = value.some((day) => {
          const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
          return weekday === 0 || weekday === 6;
        });
        if (weekend) e.preventDefault();
        h.log(`${weekend ? 'vetoed' : 'allowed'} (${source})`);
      });
      watch(h, ['dates-change']);
    },
    script: `picker.addEventListener('war-before-selection-change', (e) => {
  const weekend = e.detail.value.some((day) =>
    [0, 6].includes(new Date(day + 'T00:00:00Z').getUTCDay()),
  );
  if (weekend) e.preventDefault();
});`,
  },
  'DATE-A20-F18': {
    title: 'Multiple date selection serialization',
    behaviour:
      'Submit the form: one entry per date under the same name, or a single joined value.',
    props: multiple({
      defaultSelectedDates: ['2024-03-20', '2024-03-12', '2024-03-15'],
    }),
    setup: (h) => {
      inForm(h);
      h.button('Toggle joined', () => {
        h.el.multiSerialization =
          h.el.multiSerialization === 'joined' ? 'repeated' : 'joined';
        h.log(`multiSerialization ${h.el.multiSerialization}`);
      });
    },
  },
};
