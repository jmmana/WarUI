import {
  createThemeSwitch,
  gridThemePaletteCss,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
  controls: [
    {
      name: 'via',
      label: 'Apply via',
      type: 'select',
      default: 'option',
      options: [
        { value: 'option', label: 'grid option' },
        { value: 'attribute', label: 'ancestor attribute' },
      ],
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const viaOption = values.via !== 'attribute';
    const style = doc.createElement('style');
    style.textContent = `${gridThemePaletteCss()}.war-theme-demo{background:var(--war-color-surface,#fff);color:var(--war-color-on-surface,#1f2937);padding:8px}.war-theme-demo [role=grid]{height:200px;overflow:auto;border:1px solid var(--war-color-border,#64748b)}.war-theme-demo [role=row]{height:24px;box-sizing:border-box}`;
    const wrapper = doc.createElement('div');
    if (!viaOption) wrapper.setAttribute('data-war-theme', 'light');
    const host = doc.createElement('div');
    host.className = 'war-theme-demo';

    const fieldset = doc.createElement('fieldset');
    const legend = doc.createElement('legend');
    legend.textContent = 'Theme';
    fieldset.append(legend);

    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Orders');
    for (let i = 1; i <= 300; i++) {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      const cell = doc.createElement('span');
      cell.setAttribute('role', 'gridcell');
      const box = doc.createElement('input');
      box.type = 'checkbox';
      box.setAttribute('aria-label', `Select row ${i}`);
      cell.append(box, ` Order ${i}`);
      row.append(cell);
      grid.append(row);
    }
    const editor = doc.createElement('input');
    editor.type = 'text';
    editor.value = 'draft';
    editor.setAttribute('aria-label', 'Cell editor');
    const log = doc.createElement('ul');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Theme event log');

    const sw = createThemeSwitch(host, viaOption ? { theme: 'light' } : {});
    sw.onThemeChange(({ previous, next }) => {
      const item = doc.createElement('li');
      item.textContent = `themechange: ${previous} → ${next}`;
      log.append(item);
    });
    for (const name of ['light', 'dark'] as const) {
      const label = doc.createElement('label');
      const radio = doc.createElement('input');
      radio.type = 'radio';
      radio.name = 'war-theme';
      radio.value = name;
      radio.checked = name === 'light';
      radio.addEventListener('change', () => {
        if (viaOption) sw.setTheme(name);
        else wrapper.setAttribute('data-war-theme', name);
      });
      label.append(radio, name === 'light' ? ' Light' : ' Dark');
      fieldset.append(label);
    }
    host.append(fieldset, grid, editor, log);
    wrapper.append(host);
    target.append(style, wrapper);
    grid.scrollTop = 199 * 24;
  },
} satisfies Example;
