import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => 1710496800000; // 2024-03-15 10:00 UTC
const time = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  defaultValue: '10:30',
  now,
  ...extra,
});
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const options = (h: Harness, prop: string, values: readonly unknown[]) => {
  for (const value of values)
    h.button(`${prop} = ${String(value)}`, () => {
      (h.el as unknown as Record<string, unknown>)[prop] = value;
      h.log(`${prop} = ${String(value)}`);
    });
};

const style = (h: Harness, name: string, value: string) => {
  h.el.style.setProperty(name, value);
  h.log(`${name}: ${value}`);
};

export const timeDemos12: Record<string, Feature> = {
  'TIME-A09-F01': {
    title: 'Design tokens via CSS custom properties',
    behaviour:
      'Set a --war-dtp-* token and read every token back with getThemeTokens().',
    props: time({ display: 'inline', timeView: 'list', listInterval: 60 }),
    setup: (h) => {
      h.button('accent = success', () =>
        style(h, '--war-dtp-accent', 'var(--war-color-success)'),
      );
      h.button('getThemeTokens()', () =>
        h.log(JSON.stringify(h.el.getThemeTokens())),
      );
    },
  },
  'TIME-A09-F03': {
    title: 'High-contrast theme and forced-colors support',
    behaviour:
      'The high-contrast theme draws system colours and borders; forced colors are respected.',
    props: time({
      display: 'inline',
      timeView: 'list',
      highContrastTheme: true,
      focusRingWidth: 3,
    }),
    setup: (h) =>
      h.button('Toggle high contrast', () => {
        h.el.highContrastTheme = !h.el.highContrastTheme;
        h.log(`highContrastTheme = ${String(h.el.highContrastTheme)}`);
      }),
  },
  'TIME-A09-F06': {
    title: 'Scoped token overrides: global, container and instance',
    behaviour:
      'A token set on a container reaches the picker; the same token on the picker wins.',
    props: time({ display: 'inline' }),
    setup: (h) => {
      const holder = h.el.parentElement!;
      h.button('Container accent', () => {
        holder.style.setProperty('--war-dtp-accent', 'var(--war-color-info)');
        h.log('container --war-dtp-accent: info');
      });
      h.button('Instance accent', () =>
        style(h, '--war-dtp-accent', 'var(--war-color-warning)'),
      );
      h.button('Reset', () => {
        holder.style.removeProperty('--war-dtp-accent');
        h.el.style.removeProperty('--war-dtp-accent');
        h.log('reset');
      });
    },
  },
  'TIME-A09-F08': {
    title: 'Part-based styling with ::part and data-part',
    behaviour:
      'Every piece exposes a part name; a stylesheet from outside can target it.',
    props: time({
      display: 'inline',
      inputMode: 'segments',
      timeView: 'list',
      listInterval: 60,
    }),
    setup: (h) => {
      const sheet = new h.doc.defaultView!.CSSStyleSheet();
      sheet.replaceSync('war-date-time-picker::part(segment) { font-weight: 700; }');
      h.button('Apply ::part rule', () => {
        h.doc.adoptedStyleSheets = [...h.doc.adoptedStyleSheets, sheet];
        h.log('::part(segment) rule applied');
      });
      h.button('List parts', () => {
        const parts = new Set(
          [...(h.el.shadowRoot?.querySelectorAll('[part]') ?? [])].map((n) =>
            n.getAttribute('part'),
          ),
        );
        h.log([...parts].sort().join(', '));
      });
    },
  },
  'TIME-A09-F10': {
    title: 'Per-part inline style overrides with styles',
    behaviour: 'slotStyles puts declarations on named parts without a stylesheet.',
    props: time({
      display: 'inline',
      timeView: 'list',
      listInterval: 60,
      slotStyles: { option: 'border-radius: 12px' },
    }),
  },
  'TIME-A09-F12': {
    title: 'Custom option render template',
    behaviour: 'renderSlot replaces the text of every option and receives its state.',
    props: time({
      display: 'inline',
      timeView: 'list',
      listInterval: 60,
      defaultValue: '10:00',
      renderSlot: (slot: { time: string; selected: boolean }) =>
        `${slot.time}${slot.selected ? ' (selected)' : ''}`,
    }),
  },
  'TIME-A09-F13': {
    title: 'Custom icons',
    behaviour: 'icons replaces the trigger and clear glyphs.',
    props: time({
      display: 'popup',
      showClearButton: true,
      clearButtonVisibility: 'always',
      icons: { trigger: '◷', clear: 'x' },
    }),
  },
  'TIME-A09-F14': {
    title: 'Custom action bar template',
    behaviour:
      'renderActionBar replaces the action buttons and hands over accept, cancel, clear and now.',
    props: time({ display: 'inline', showNowButton: true }),
    setup: (h) => {
      h.el.renderActionBar = (actions) => {
        const bar = h.doc.createElement('span');
        for (const name of ['accept', 'cancel', 'clear', 'now'] as const) {
          const b = h.doc.createElement('button');
          b.type = 'button';
          b.dataset['action'] = name;
          b.textContent = name;
          b.addEventListener('click', () => {
            actions[name]();
            h.log(name);
          });
          bar.append(b);
        }
        return bar;
      };
      h.refresh();
    },
  },
  'TIME-A09-F15': {
    title: 'Custom column headers and separators',
    behaviour: 'Headings above the stepper columns and a custom separator.',
    props: time({
      display: 'inline',
      timeView: 'stepper',
      showSeconds: true,
      format: 'HH:mm:ss',
      showColumnHeaders: true,
      columnLabels: { hour: 'Hr', minute: 'Min', second: 'Sec' },
      separator: '·',
    }),
  },
  'TIME-A09-F16': {
    title: 'Animation customization',
    behaviour: 'Choose the popup animation; reduced motion switches it off.',
    props: time({ display: 'popup', popupAnimation: 'scale' }),
    setup: (h) => options(h, 'popupAnimation', ['fade', 'scale', 'slide']),
  },
  'TIME-A09-F19': {
    title: 'Headless mode',
    behaviour:
      'getHeadless() returns state and attribute bags to drive your own markup.',
    props: time({ display: 'popup' }),
    setup: (h) =>
      h.button('getHeadless()', () => h.log(JSON.stringify(h.el.getHeadless()))),
  },
  'TIME-A09-F20': {
    title: 'Interactive theme builder and export',
    behaviour: 'Export the tokens as JSON, change them, and import them back.',
    props: time({ display: 'inline', timeView: 'list', listInterval: 60 }),
    setup: (h) => {
      let saved = '';
      h.button('Export', () => {
        saved = h.el.exportTheme();
        h.log(saved.replace(/\s+/g, ' '));
      });
      h.button('Set accent', () => style(h, '--war-dtp-accent', 'var(--war-color-danger)'));
      h.button('Import', () => {
        h.log(`applied ${h.el.importTheme(saved).length} tokens`);
      });
    },
  },
};
