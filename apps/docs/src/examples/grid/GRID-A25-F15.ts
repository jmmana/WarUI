import { createHiddenLayout } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const layout = createHiddenLayout(panel, {
  autoMeasure: true,
  onAutoSize: ({ width }) => sizeColumns(width),
  onLayoutReady: () => console.log('layoutready'),
});
layout.refreshLayout(); // manual fallback`;

export default {
  featureId: 'GRID-A25-F15',
  title: 'Sizing in hidden containers and tabs',
  description:
    'A grid created inside a hidden tab panel sizes its columns when the tab is revealed.',
  expectedBehavior:
    'With auto re-measure on, opening the Grid tab sizes the columns and layoutready fires once. With it off, columns stay collapsed until Refresh layout is clicked.',
  controls: [
    {
      name: 'method',
      label: 'Hide method',
      type: 'select',
      default: 'display',
      options: [
        { value: 'display', label: 'display:none' },
        { value: 'hidden', label: 'hidden attribute' },
        { value: 'content-visibility', label: 'content-visibility' },
        { value: 'details', label: 'details element' },
      ],
    },
    {
      name: 'auto',
      label: 'Re-measure automatically',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'refreshLayout',
      description: 'Measures now, even with auto measure off.',
    },
    {
      kind: 'Option',
      name: 'autoSizeColumns',
      description: 'Size columns once at the first non-zero layout.',
    },
    {
      kind: 'Event',
      name: 'layoutready',
      description: 'Fires once after the first non-zero layout.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const method = String(values.method);
    const wrap = doc.createElement('div');
    const tabs = doc.createElement('div');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Settings');
    tabs.style.cssText = 'display:flex;gap:8px;margin-bottom:8px';
    const mkTab = (id: string, text: string) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.id = id;
      b.setAttribute('role', 'tab');
      b.textContent = text;
      b.style.cssText = 'padding:6px 12px;cursor:pointer';
      return b;
    };
    const general = mkTab('f15-tab-general', 'General');
    const gridTab = mkTab('f15-tab-grid', 'Grid');
    tabs.append(general, gridTab);

    const generalPanel = doc.createElement('div');
    generalPanel.setAttribute('role', 'tabpanel');
    generalPanel.setAttribute('aria-labelledby', general.id);
    generalPanel.textContent = 'General settings live here.';

    const details = doc.createElement('details');
    const summary = doc.createElement('summary');
    summary.textContent = 'Grid panel';
    const panel = doc.createElement('div');
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', gridTab.id);
    const fill = doc.createElement('div');
    fill.style.cssText = 'width:100%;min-height:1px';
    panel.append(fill);
    if (method === 'details') details.append(summary, panel);
    else {
      details.open = true;
      details.append(panel);
    }

    const status = doc.createElement('output');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Layout status');
    status.style.cssText = 'display:block;margin-top:8px';
    const refresh = doc.createElement('button');
    refresh.type = 'button';
    refresh.textContent = 'Refresh layout';
    refresh.style.cssText = 'margin-top:8px;padding:6px 12px;cursor:pointer';
    wrap.append(tabs, generalPanel, details, status, refresh);
    target.append(wrap);

    const hide = () => {
      panel.hidden = method === 'hidden';
      panel.style.display = method === 'display' ? 'none' : '';
      panel.style.contentVisibility =
        method === 'content-visibility' ? 'hidden' : '';
      if (method === 'content-visibility')
        panel.style.containIntrinsicSize = '0 0';
      if (method === 'details') details.open = false;
    };
    const show = () => {
      panel.hidden = false;
      panel.style.display = '';
      panel.style.contentVisibility = '';
      if (method === 'details') details.open = true;
    };
    hide();

    const grid = createPeopleGrid(100000);
    const demo = mountGridDemo(fill, { grid, height: 300, label: 'People' });
    let readyCount = 0;
    let sized = 0;
    const render = () => {
      status.value = `${sized > 0 ? `Columns sized at ${sized}px` : 'Columns collapsed (0px)'}. layoutready fired ${readyCount} ${readyCount === 1 ? 'time' : 'times'}`;
    };
    render();
    const layout = createHiddenLayout(fill, {
      autoMeasure: Boolean(values.auto),
      onAutoSize({ width }) {
        sized = width;
        demo.refresh();
        render();
      },
      onLayoutReady() {
        readyCount++;
        render();
      },
    });
    gridTab.addEventListener('click', () => {
      gridTab.setAttribute('aria-selected', 'true');
      general.setAttribute('aria-selected', 'false');
      generalPanel.hidden = true;
      show();
    });
    general.addEventListener('click', () => {
      general.setAttribute('aria-selected', 'true');
      gridTab.setAttribute('aria-selected', 'false');
      generalPanel.hidden = false;
      hide();
    });
    general.setAttribute('aria-selected', 'true');
    gridTab.setAttribute('aria-selected', 'false');
    refresh.addEventListener('click', () => {
      layout.refreshLayout();
    });
  },
} satisfies Example;
