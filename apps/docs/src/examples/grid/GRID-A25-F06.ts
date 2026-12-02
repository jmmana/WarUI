import {
  contrastRatio,
  createTokenOverrides,
  gridAccentCss,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const overrides = createTokenOverrides(zone);
overrides.set('--war-color-accent', '#c2410c');
console.log(overrides.toCss('.brand-zone'));`;

const selectors = {
  stage: '.demo-stage',
  zone: '.brand-zone',
  grid: '[data-war-grid].branded',
} as const;

export default {
  featureId: 'GRID-A25-F06',
  title: 'Overriding individual tokens with plain CSS',
  description:
    'Override accent, header and border tokens at any CSS scope with custom properties.',
  expectedBehavior:
    'Edits apply only at the selected scope and the CSS panel shows the exact declarations. Selection and hover tints follow the accent.',
  controls: [
    { name: 'accent', label: 'Accent color', type: 'text', default: '#c2410c' },
    {
      name: 'header',
      label: 'Header background',
      type: 'text',
      default: '#fff7ed',
    },
    { name: 'border', label: 'Border color', type: 'text', default: '#9a3412' },
    {
      name: 'scope',
      label: 'Scope',
      type: 'select',
      default: 'zone',
      options: [
        { value: 'stage', label: 'Whole demo (:root equivalent)' },
        { value: 'zone', label: '.brand-zone' },
        { value: 'grid', label: 'Single grid' },
      ],
    },
  ],
  api: [
    { kind: 'Method', name: 'createTokenOverrides' },
    { kind: 'Method', name: 'gridAccentCss' },
    { kind: 'Method', name: 'meetsContrast' },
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
    const style = doc.createElement('style');
    style.textContent = gridAccentCss();
    const stage = doc.createElement('div');
    stage.className = 'demo-stage';
    stage.style.display = 'flex';
    stage.style.gap = '1rem';
    const zone = doc.createElement('div');
    zone.className = 'brand-zone';
    const build = (label: string, branded: boolean) => {
      const grid = doc.createElement('div');
      grid.setAttribute('role', 'grid');
      grid.setAttribute('aria-label', label);
      grid.setAttribute('data-war-grid', '');
      if (branded) grid.classList.add('branded');
      const row = (role: string, texts: string[], selected?: boolean) => {
        const r = doc.createElement('div');
        r.setAttribute('role', 'row');
        if (selected !== undefined)
          r.setAttribute('aria-selected', String(selected));
        r.style.display = 'flex';
        for (const t of texts) {
          const c = doc.createElement('div');
          c.setAttribute('role', role);
          c.style.flex = '1';
          c.style.padding = '0.25rem 0.5rem';
          c.textContent = t;
          if (role === 'columnheader' && t === 'Name')
            c.setAttribute('aria-sort', 'ascending');
          r.append(c);
        }
        return r;
      };
      grid.append(
        row('columnheader', ['Name', 'Price']),
        row('gridcell', ['Pen', '2'], true),
        row('gridcell', ['Ink', '5'], false),
      );
      return grid;
    };
    const left = build('Default grid', false);
    const right = build('Branded grid', true);
    zone.append(right);
    stage.append(left, zone);
    const scope = String(values.scope) as keyof typeof selectors;
    const el = scope === 'stage' ? stage : scope === 'grid' ? right : zone;
    const alert = doc.createElement('p');
    alert.setAttribute('role', 'alert');
    const contrast = doc.createElement('p');
    contrast.setAttribute('role', 'status');
    contrast.setAttribute('aria-label', 'Contrast check');
    const messages: string[] = [];
    const o = createTokenOverrides(el, {
      development: true,
      onWarning: (m) => messages.push(m),
    });
    o.set('--war-color-accent', String(values.accent));
    o.set('--war-grid-header-bg', String(values.header));
    o.set('--war-grid-border-color', String(values.border));
    alert.textContent = messages.join(' ');
    const ratio = contrastRatio(String(values.accent), '#ffffff');
    contrast.textContent =
      ratio === undefined
        ? 'Contrast not checked for this color format'
        : ratio >= 3
          ? `Accent contrast ${ratio.toFixed(1)}:1 passes`
          : `Warning: accent contrast ${ratio.toFixed(1)}:1 is below 3:1`;
    const panel = doc.createElement('pre');
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'Generated CSS');
    panel.textContent = o.toCss(selectors[scope]);
    target.append(style, stage, alert, contrast, panel);
  },
} satisfies Example;
