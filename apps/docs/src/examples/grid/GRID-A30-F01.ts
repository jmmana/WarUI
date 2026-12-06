import { peopleColumns } from './_demo/index.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import {
  createDocsExample,
  type ExampleFramework,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const shell = createDocsExample({ exampleConfig: { rows: 20 } });
shell.setConfig({ theme: 'dark' });
shell.getSource();`;

export default {
  featureId: 'GRID-A30-F01',
  title: 'Live example shell with config controls',
  description:
    'The standard docs frame: a running grid, config controls, and Source, API and Expected Behaviour tabs.',
  expectedBehavior:
    'Changing a control re-renders the grid and the source together. Reset restores the defaults. Zero rows shows the empty-state overlay.',
  controls: [
    {
      name: 'rows',
      label: 'Row count',
      type: 'select',
      default: '20',
      options: [
        { value: '0', label: '0' },
        { value: '20', label: '20' },
        { value: '1000', label: '1000' },
      ],
    },
    {
      name: 'columns',
      label: 'Column count',
      type: 'number',
      default: 4,
      min: 1,
      max: 8,
    },
    {
      name: 'theme',
      label: 'Theme',
      type: 'select',
      default: 'light',
      options: [
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
        { value: 'high-contrast', label: 'High contrast' },
      ],
    },
    {
      name: 'density',
      label: 'Density',
      type: 'select',
      default: 'standard',
      options: [
        { value: 'compact', label: 'Compact' },
        { value: 'standard', label: 'Standard' },
        { value: 'comfortable', label: 'Comfortable' },
      ],
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createDocsExample',
      description: 'Creates the state behind the example shell.',
    },
    {
      kind: 'Method',
      name: 'normalizeExampleConfig',
      description: 'Validates config values and applies defaults.',
    },
    {
      kind: 'Method',
      name: 'renderSource',
      description: 'Generates source code for the options in use.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host, values) {
    const doc = host.ownerDocument;
    const shell = createDocsExample({ exampleConfig: values });
    const config = shell.getConfig();
    const grid = createPeopleGrid(config.rows, {
      columns: peopleColumns.slice(0, config.columns),
    });
    const demo = mountGridDemo(host, {
      grid,
      height: 260,
      emptyText: 'No rows to show',
    });
    const rowHeight = { compact: 28, standard: 34, comfortable: 44 }[
      config.density
    ];
    demo.root.setAttribute('data-war-theme', config.theme);
    demo.root.setAttribute('data-war-density', config.density);
    demo.root.style.setProperty('--wgd-row-h', `${rowHeight}px`);
    demo.view.refresh();
    demo.output('Example change', shell.getAnnouncement(), 'State');

    const box = demo.box('Example shell');
    const list = doc.createElement('div');
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', 'Example sections');
    list.className = 'wgd-toolbar';
    const names = ['Preview', 'Source', 'API', 'Expected Behaviour'];
    const tabs: HTMLButtonElement[] = [];
    const panels: HTMLElement[] = [];
    const content = [
      () => {
        const p = doc.createElement('p');
        p.textContent = `Showing ${shell.getAnnouncement().replace('Example updated: ', '')}.`;
        return p;
      },
      () => {
        const pre = doc.createElement('pre');
        pre.tabIndex = 0;
        pre.dir = 'ltr';
        pre.textContent = shell.getSource();
        return pre;
      },
      () => {
        const ul = doc.createElement('ul');
        for (const ref of shell.getApiRefs()) {
          const li = doc.createElement('li');
          const a = doc.createElement('a');
          a.href = ref.href;
          a.textContent = ref.name;
          li.append(a, ` ${ref.description}`);
          ul.append(li);
        }
        return ul;
      },
      () => {
        const p = doc.createElement('p');
        p.textContent = shell.getExpectedBehavior();
        return p;
      },
    ];
    const select = (index: number, focus = false) => {
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
        const panel = panels[i];
        if (panel) panel.hidden = i !== index;
      });
      if (focus) tabs[index]?.focus();
    };
    names.forEach((name, i) => {
      const tab = doc.createElement('button');
      tab.type = 'button';
      tab.className = 'wgd-btn';
      tab.setAttribute('role', 'tab');
      tab.id = `shell-tab-${i}`;
      tab.setAttribute('aria-controls', `shell-panel-${i}`);
      tab.textContent = name;
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', (event) => {
        const target = (
          {
            ArrowRight: (i + 1) % names.length,
            ArrowLeft: (i + names.length - 1) % names.length,
            Home: 0,
            End: names.length - 1,
          } as Record<string, number>
        )[event.key];
        if (target !== undefined) {
          event.preventDefault();
          select(target, true);
        }
      });
      tabs.push(tab);
      list.append(tab);
      const panel = doc.createElement('div');
      panel.setAttribute('role', 'tabpanel');
      panel.id = `shell-panel-${i}`;
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      panel.append((content[i] as () => HTMLElement)());
      panels.push(panel);
    });
    box.append(list, ...panels);
    select(0);
    void (null as unknown as ExampleFramework);
  },
} satisfies Example;
