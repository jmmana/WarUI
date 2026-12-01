import {
  renderPanelHeader,
  type PanelHeaderRenderOptions,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `// Built-in fields
renderPanelHeader(document, {
  id: 'sales', title: 'Sales', subtitle: 'Last updated 09:00',
  icon: '/icons/chart.svg', headingLevel: 2,
});
// Custom header: replaces title, icon and subtitle entirely
renderPanelHeader(document, { id: 'ops', title: 'Ops', slotContent: [tabs] });`;

const iconSrc = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#36c"/></svg>',
)}`;

export default {
  featureId: 'DASH-A02-F06',
  title: 'Header slot: title, icon and subtitle',
  description:
    'Three panels: a plain title, a title with icon and subtitle, and a custom header with a tab switcher.',
  expectedBehavior:
    'Header content updates live as controls change. Hiding the header collapses its space, and the panel keeps an accessible name through aria-label. A custom header fully replaces the built-in fields.',
  status: 'experimental',
  controls: [
    { name: 'title', label: 'Title text', type: 'text', default: 'Sales overview' },
    { name: 'icon', label: 'Icon (panel 2)', type: 'checkbox', default: true },
    { name: 'subtitle', label: 'Subtitle (panel 2)', type: 'checkbox', default: true },
    { name: 'showHeader', label: 'showHeader', type: 'checkbox', default: true },
    { name: 'customHeader', label: 'Custom header slot (panel 3)', type: 'checkbox', default: true },
  ],
  api: [
    { kind: 'Option', name: 'title', type: 'string', description: 'Rendered as text inside a heading. Names the panel.' },
    { kind: 'Option', name: 'subtitle', type: 'string', description: 'Secondary line below the title.' },
    { kind: 'Option', name: 'icon', type: 'string', description: 'Image URL. Decorative unless iconLabel is set; removed if it fails to load.' },
    { kind: 'Option', name: 'headingLevel', type: '1 | 2 | 3 | 4 | 5 | 6', description: 'Heading level of the title. Default 2.' },
    { kind: 'Option', name: 'showHeader', type: 'boolean', description: 'Default true. When false the header takes no space and aria-label carries the title.' },
    { kind: 'Slot', name: 'slot="header" (slotContent)', description: 'Custom header content. Replaces the built-in fields entirely.' },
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
    const title = String(values.title);
    const showHeader = values.showHeader === true;
    const wrap = doc.createElement('div');
    wrap.style.cssText =
      'display:grid;grid-template-columns:repeat(auto-fit,minmax(12rem,1fr));gap:.75rem';

    const tabs = (): HTMLElement => {
      const list = doc.createElement('div');
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-label', 'Range');
      ['Day', 'Week'].forEach((label, index) => {
        const tab = doc.createElement('button');
        tab.type = 'button';
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-selected', String(index === 0));
        tab.textContent = label;
        tab.addEventListener('click', () => {
          for (const other of Array.from(list.children))
            other.setAttribute('aria-selected', String(other === tab));
        });
        list.append(tab);
      });
      return list;
    };

    const addPanel = (
      id: string,
      extra: Omit<PanelHeaderRenderOptions, 'id' | 'title' | 'showHeader'>,
    ) => {
      const { element, model } = renderPanelHeader(doc, {
        ...extra,
        id,
        title,
        showHeader,
      });
      const section = doc.createElement('section');
      section.style.cssText = 'border:1px solid #666;padding:.5rem;min-width:0';
      for (const [name, value] of Object.entries(model.aria))
        section.setAttribute(name, value);
      const body = doc.createElement('p');
      body.textContent = `Body of ${id}`;
      if (element) section.append(element);
      section.append(body);
      wrap.append(section);
    };

    addPanel('panel-1', {});
    addPanel('panel-2', {
      icon: values.icon === true ? iconSrc : undefined,
      subtitle: values.subtitle === true ? 'Last updated 09:00' : undefined,
    });
    addPanel('panel-3', {
      slotContent: values.customHeader === true ? [tabs()] : undefined,
    });
    target.append(wrap);
  },
} satisfies Example;