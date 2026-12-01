import type { Example } from '../../lib/examples.js';
import {
  baseUnitWidth,
  describeAspectResize,
  resolveAspect,
  type AspectRounding,
} from '../../../../../packages/core/src/dashboard/index.js';

const source = `const unit = baseUnitWidth({ containerWidth: 720, columns: 12, gapX: 12 });
const { w, h, warnings } = resolveAspect(
  { w: 6, h: 1, aspectRatio: '16:9', minH: 1, maxH: 12 },
  { unit, rowHeight: 40, gapX: 12, gapY: 12, columns: 12, aspectRounding: 'nearest' },
);`;

interface DemoItem {
  id: string;
  label: string;
  w: number;
  h: number;
  aspectRatio: string;
}

export default {
  featureId: 'DASH-A01-F11',
  title: 'Per-item aspect ratio lock',
  description: 'Derive an item height from its width so media keeps its shape.',
  expectedBehavior:
    'Changing w recomputes h as the row count whose pixel height, including row gaps, best matches width / aspectRatio under the rounding mode. Explicit h values are overridden.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'item.aspectRatio',
      description: "A positive number or a 'W:H' string. Derives h from w.",
    },
    {
      kind: 'Option',
      name: 'aspectRounding',
      description: "'nearest', 'up' or 'down'. Controls how the row count is rounded.",
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const columns = 12;
    const gap = 12;
    const rowHeight = 40;
    const unit = baseUnitWidth({ containerWidth: 720, columns, gapX: gap });
    const items: DemoItem[] = [
      { id: 'video', label: 'Video 16:9', w: 6, h: 1, aspectRatio: '16:9' },
      { id: 'square', label: 'Chart 1:1', w: 4, h: 1, aspectRatio: '1:1' },
    ];

    const select = (label: string, values: readonly string[]) => {
      const element = doc.createElement('select');
      element.setAttribute('aria-label', label);
      for (const value of values) {
        const option = doc.createElement('option');
        option.value = value;
        option.textContent = value;
        element.append(option);
      }
      return element;
    };
    const picker = select('Selected item', items.map((item) => item.id));
    const preset = select('Aspect ratio', ['16:9', '4:3', '1:1', '21:9']);
    const rounding = select('Aspect rounding', ['nearest', 'up', 'down']);
    const width = doc.createElement('input');
    width.type = 'number';
    width.min = '1';
    width.max = String(columns);
    width.setAttribute('aria-label', 'Width in columns');
    const status = doc.createElement('output');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const warnings = doc.createElement('p');

    const grid = doc.createElement('div');
    grid.style.cssText = `display:grid;width:720px;max-width:100%;gap:${gap}px;grid-template-columns:repeat(${columns},minmax(0,1fr));grid-auto-rows:${rowHeight}px;`;
    const elements = new Map<string, HTMLElement>();
    for (const item of items) {
      const element = doc.createElement('div');
      element.style.cssText = 'background:#8884;overflow:hidden;';
      elements.set(item.id, element);
      grid.append(element);
    }

    const current = () => items.find((item) => item.id === picker.value) ?? items[0]!;
    const paint = () => {
      for (const item of items) {
        const element = elements.get(item.id)!;
        element.style.gridColumn = `span ${item.w}`;
        element.style.gridRow = `span ${item.h}`;
        element.textContent = `${item.label} (${item.w} x ${item.h})`;
      }
      const item = current();
      width.value = String(item.w);
      preset.value = item.aspectRatio;
    };
    const resolve = (announce: boolean) => {
      const warned: string[] = [];
      for (const item of items) {
        const result = resolveAspect(item, {
          unit,
          rowHeight,
          gapX: gap,
          gapY: gap,
          columns,
          aspectRounding: rounding.value as AspectRounding,
        });
        item.w = result.w;
        item.h = result.h;
        warned.push(...result.warnings);
      }
      paint();
      warnings.textContent = warned.join(' ');
      if (announce) status.value = describeAspectResize(current().w, current().h);
    };

    picker.addEventListener('change', paint);
    width.addEventListener('input', () => {
      const value = Math.round(Number(width.value));
      if (!Number.isFinite(value)) return;
      current().w = Math.min(columns, Math.max(1, value));
      resolve(true);
    });
    preset.addEventListener('change', () => {
      current().aspectRatio = preset.value;
      resolve(true);
    });
    rounding.addEventListener('change', () => resolve(true));

    target.append(picker, width, preset, rounding, status, warnings, grid);
    resolve(false);
  },
} satisfies Example;