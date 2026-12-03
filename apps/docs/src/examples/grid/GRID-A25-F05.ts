import {
  anchorScrollTop,
  createGridDensity,
  gridDensityTokens,
  type GridDensity,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const density = createGridDensity(host, { density: 'normal' });
density.setDensity('compact');`;
const viewportHeight = 300;
const total = 10000;

export default {
  featureId: 'GRID-A25-F05',
  title: 'Density modes',
  description:
    'Switch compact, normal and comfortable density on a virtualized list.',
  expectedBehavior:
    'Row height changes while the first visible row stays anchored.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createGridDensity',
      description: 'Applies a density to a host element.',
    },
    {
      kind: 'Event',
      name: 'densitychange',
      description: 'Fires when the density changes.',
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
    const host = doc.createElement('div');
    const density = createGridDensity(host, { density: 'normal' });
    const readout = doc.createElement('p');
    readout.setAttribute('role', 'status');
    readout.setAttribute('aria-label', 'Density readout');
    const viewport = doc.createElement('div');
    viewport.setAttribute('role', 'region');
    viewport.setAttribute('aria-label', 'Rows viewport');
    viewport.tabIndex = 0;
    viewport.style.cssText = `height:${viewportHeight}px;overflow:auto;position:relative`;
    const spacer = doc.createElement('div');
    spacer.style.position = 'relative';
    viewport.append(spacer);
    let first = 5000;
    const height = () => gridDensityTokens[density.getDensity()].rowHeight;
    const paint = () => {
      const h = height();
      const count = Math.ceil(viewportHeight / h);
      spacer.style.height = `${total * h}px`;
      const rows: HTMLElement[] = [];
      for (let i = first; i < Math.min(total, first + count + 2); i++) {
        const row = doc.createElement('div');
        row.textContent = `Row ${i + 1}`;
        row.style.cssText = `position:absolute;left:0;right:0;top:${i * h}px;height:${h}px`;
        rows.push(row);
      }
      spacer.replaceChildren(...rows);
      readout.textContent = `Row height ${h}px, first visible row ${first + 1}, ${count} rows visible`;
    };
    viewport.addEventListener('scroll', () => {
      first = Math.floor(viewport.scrollTop / height());
      paint();
    });
    const buttons = new Map<GridDensity, HTMLButtonElement>();
    const mark = () => {
      for (const [name, b] of buttons)
        b.setAttribute('aria-pressed', String(name === density.getDensity()));
    };
    const choose = (name: GridDensity, label: string) => {
      const b = action(doc, label, () => {
        const old = height();
        density.setDensity(name);
        const next = height();
        paint();
        viewport.scrollTop = anchorScrollTop(first * old, old, next);
        first = Math.floor(viewport.scrollTop / next);
        paint();
        mark();
      });
      buttons.set(name, b);
      return b;
    };
    const group = doc.createElement('div');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Density');
    group.append(
      choose('compact', 'Compact'),
      choose('normal', 'Normal'),
      choose('comfortable', 'Comfortable'),
    );
    host.append(group, readout, viewport);
    target.append(host);
    paint();
    viewport.scrollTop = first * height();
    mark();
  },
} satisfies Example;
