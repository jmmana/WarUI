import {
  createGrid,
  createThemeSwitch,
  gridThemePaletteCss,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const theme = createThemeSwitch(gridElement, { theme: 'light' });
theme.onThemeChange(({ previous, next }) => log(previous, next));
theme.setTheme('dark');`;

export default {
  featureId: 'GRID-A25-F02',
  title: 'Light and dark theme switching',
  description:
    'Switch themes at runtime. Only token values change, so rows, scroll, selection and editors are preserved.',
  expectedBehavior:
    'Switching recolors the grid while scroll offset, selection and the editor value are retained, and a themechange event is logged.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createThemeSwitch',
      description: 'Creates a theme switch for a grid host.',
    },
    {
      kind: 'Method',
      name: 'setTheme',
      description: 'Sets the explicit theme.',
    },
    {
      kind: 'Event',
      name: 'themechange',
      description: 'Fires once per switch with previous and next.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const style = doc.createElement('style');
    // Scope the palette to this demo so the portal theme is not affected.
    style.textContent =
      gridThemePaletteCss().replaceAll(
        '[data-war-theme',
        ':is(.war-theme-demo,.war-theme-demo .wgd)[data-war-theme',
      ) +
      '.war-theme-demo .wgd{background:var(--war-color-surface);color:var(--war-color-on-surface);padding:8px}';
    const wrapper = doc.createElement('div');
    wrapper.className = 'war-theme-demo';
    target.append(style, wrapper);

    type Row = { id: number };
    const selected = new Set<number>();
    const demo = mountGridDemo<Row>(wrapper, {
      grid: createGrid<Row>({
        batching: 'sync',
        getRowId: (row) => String(row.id),
        rows: Array.from({ length: 300 }, (_, i) => ({ id: i + 1 })),
        columns: [
          { id: 'select', header: 'Pick', width: 70, valueGetter: () => '' },
          {
            id: 'order',
            header: 'Order',
            width: 240,
            valueGetter: (row) => `Order ${row.id}`,
          },
        ],
      }),
      label: 'Orders',
      height: 240,
      renderCell(host, row, columnId) {
        if (columnId !== 'select') return false;
        const box = doc.createElement('input');
        box.type = 'checkbox';
        box.checked = selected.has(row.id);
        box.setAttribute('aria-label', `Select row ${row.id}`);
        // Keep the grid from redrawing the cell while the checkbox handles the click.
        box.addEventListener('click', (event) => event.stopPropagation());
        box.addEventListener('keydown', (event) => event.stopPropagation());
        box.addEventListener('change', () => {
          if (box.checked) selected.add(row.id);
          else selected.delete(row.id);
        });
        host.append(box);
        return true;
      },
    });
    const sw = createThemeSwitch(demo.root, { theme: 'light' });
    let via = 'option';
    let theme: 'light' | 'dark' = 'light';
    const apply = () => {
      if (via === 'option') {
        wrapper.removeAttribute('data-war-theme');
        sw.setTheme(theme);
      } else {
        wrapper.setAttribute('data-war-theme', theme);
        sw.setTheme(undefined);
      }
    };
    demo.select(
      'Apply via',
      [
        ['option', 'grid option'],
        ['attribute', 'ancestor attribute'],
      ],
      (value) => {
        via = value;
        apply();
      },
      via,
    );
    const fieldset = doc.createElement('fieldset');
    const legend = doc.createElement('legend');
    legend.textContent = 'Theme';
    fieldset.append(legend);
    for (const name of ['light', 'dark'] as const) {
      const label = doc.createElement('label');
      const radio = doc.createElement('input');
      radio.type = 'radio';
      radio.name = 'war-theme';
      radio.value = name;
      radio.checked = name === theme;
      radio.addEventListener('change', () => {
        theme = name;
        apply();
      });
      label.append(radio, name === 'light' ? ' Light' : ' Dark');
      fieldset.append(label);
    }
    demo.toolbar.append(fieldset);
    demo.input('Cell editor', { value: 'draft' }, () => undefined);
    const log = demo.log('Theme event log', 'Theme events');
    sw.onThemeChange(({ previous, next }) =>
      log.add(`themechange: ${previous} → ${next}`),
    );
  },
} satisfies Example;
