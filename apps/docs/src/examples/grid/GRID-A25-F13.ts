import { createFillLayout } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const layout = createFillLayout(host, {
  layout: 'fill',
  onViewportChange: ({ height }) => renderer.setViewportHeight(height),
  onLayoutWarning: ({ code, remediation }) => console.warn(code, remediation),
});
layout.refreshLayout(); // idempotent`;

const PROBE = 397;

export default {
  featureId: 'GRID-A25-F13',
  title: 'Fill-container layout',
  description:
    'The grid fills the content box of its parent and virtualizes 100,000 rows inside it.',
  expectedBehavior:
    'The grid fills the space under the header and adjusts when the container is resized. Without min-height: 0 in a flex or grid parent, shrinking overflows and a layoutwarning explains the fix. A zero-height parent also warns.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'layout',
      description: "'fill' takes the parent's content box.",
    },
    {
      kind: 'Method',
      name: 'refreshLayout',
      description: 'Measures now. Idempotent.',
    },
    {
      kind: 'Event',
      name: 'layoutwarning',
      description: 'Zero size or overflow, with a remediation message.',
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
    const controls = doc.createElement('div');
    controls.style.cssText =
      'display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:8px';
    const field = (label: string, control: HTMLElement, after = false) => {
      const wrapper = doc.createElement('label');
      wrapper.style.cssText = 'display:inline-flex;gap:6px;align-items:center';
      if (after) wrapper.append(control, label);
      else wrapper.append(label, control);
      controls.append(wrapper);
    };
    const type = doc.createElement('select');
    for (const [value, text] of [
      ['flex', 'Flex column'],
      ['grid', 'CSS grid'],
      ['absolute', 'Absolute'],
      ['block', 'Block with height'],
    ] as const)
      type.add(new Option(text, value));
    const slider = doc.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '600';
    slider.value = '360';
    const fix = doc.createElement('input');
    fix.type = 'checkbox';
    fix.checked = true;
    field('Parent type ', type);
    field('Container height ', slider);
    field('Apply min-height: 0', fix, true);

    const parent = doc.createElement('div');
    const header = doc.createElement('div');
    header.textContent = 'App header';
    header.style.cssText =
      'height:40px;flex:none;box-sizing:border-box;padding:10px 12px;font-weight:600;border-bottom:1px solid currentColor';
    const fill = doc.createElement('div');
    parent.append(header, fill);

    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Layout status');
    status.style.cssText = 'display:block;margin-top:8px';
    const alert = doc.createElement('p');
    alert.setAttribute('role', 'alert');
    alert.style.cssText = 'margin:4px 0;min-height:1.2em';
    target.append(controls, parent, status, alert);

    const grid = createPeopleGrid(100000);
    const demo = mountGridDemo(fill, { grid, height: PROBE, label: 'People' });
    const inner = [...demo.root.querySelectorAll<HTMLElement>('*')].find(
      (node) => node.style.height === `${PROBE}px`,
    );

    const layout = createFillLayout(fill, {
      applyStyles: false,
      onViewportChange({ width, height }) {
        status.value = `Viewport ${width}×${height}px, ${grid.getRowCount()} rows`;
        if (inner) {
          const chrome = Math.max(
            0,
            demo.root.offsetHeight - inner.offsetHeight,
          );
          inner.style.height = `${Math.max(120, height - chrome)}px`;
          demo.refresh();
        }
      },
      onLayoutWarning(event) {
        alert.textContent = `${event.message} ${event.remediation}`;
      },
      onLayoutRecovered() {
        if (layout.getActiveWarnings().length === 0) alert.textContent = '';
      },
    });

    const apply = () => {
      const h = Number(slider.value);
      const base = `height:${h}px;position:relative;box-sizing:border-box;border:1px solid currentColor;overflow:hidden;`;
      const minH = fix.checked ? '0' : 'auto';
      if (type.value === 'flex') {
        parent.style.cssText = `${base}display:flex;flex-direction:column`;
        fill.style.cssText = `flex:1 1 auto;min-width:0;min-height:${minH}`;
      } else if (type.value === 'grid') {
        parent.style.cssText = `${base}display:grid;grid-template-rows:40px ${fix.checked ? 'minmax(0,1fr)' : '1fr'}`;
        fill.style.cssText = `min-width:0;min-height:${minH}`;
      } else if (type.value === 'absolute') {
        parent.style.cssText = base;
        fill.style.cssText =
          'position:absolute;top:40px;left:0;right:0;bottom:0;min-height:0';
      } else {
        parent.style.cssText = base;
        fill.style.cssText = 'height:calc(100% - 40px);min-height:0';
      }
      layout.refreshLayout();
    };
    type.addEventListener('change', apply);
    slider.addEventListener('input', apply);
    fix.addEventListener('change', apply);
    apply();
  },
} satisfies Example;
