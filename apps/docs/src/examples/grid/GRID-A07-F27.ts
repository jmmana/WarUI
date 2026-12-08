import type { Example } from '../../lib/examples.js';
import { createHtmlCells } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createHtmlCells,
  defineWarGrid,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const panel = target.appendChild(document.createElement('div'));
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
};
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addToggle = (
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
) => {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = checked;
  box.addEventListener('input', () => onChange(box.checked));
  addField(label, box);
  return box;
};
const allowed = new Set(['B', 'I', 'A', 'CODE']);
const sanitizer = (html: string) => {
  const template = document.createElement('template');
  template.innerHTML = html;
  for (const element of [...template.content.querySelectorAll('*')]) {
    if (!allowed.has(element.tagName))
      element.replaceWith(element.textContent ?? '');
    else
      for (const attribute of [...element.attributes])
        if (attribute.name !== 'href') element.removeAttribute(attribute.name);
  }
  return template.innerHTML;
};
const warnings: string[] = [];
const onWarning = (m: string) => {
  warnings.push(m);
};
let render = createHtmlCells({ sanitizer, onWarning });
const samples = [
  '<b>Bold</b> and <i>italic</i>',
  '<a href="https://example.com">safe link</a>',
  '<a href="javascript:alert(1)">unsafe link</a>',
  '<code>npm install</code><img src=x onerror=alert(1)>',
];
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Snippets';
warGrid.rowData = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  html: samples[i % 4]!,
}));
warGrid.columns = [
  { id: 'html', field: 'html', header: 'Snippet', width: 420 },
];
warGrid.selectionMode = 'multiple';
warGrid.viewOptions = {
  renderCell(host, row) {
    render(host, row.html);
    return true;
  },
};
target.append(warGrid, panel);
const out = addCode('Warnings');
addToggle('Use sanitizer', true, (on) => {
  render = createHtmlCells(on ? { sanitizer, onWarning } : { onWarning });
  warGrid.view!.refresh();
  queueMicrotask(() => (out.textContent = warnings.join('\\n')));
});
`;

export default {
  featureId: 'GRID-A07-F27',
  title: 'Opt-in trusted HTML with sanitizer hook',
  description:
    'When HTML output is genuinely needed, a column can set `html: true`. The grid then requires a sanitizer function, for example an app-provided DOMPurify-style sanitizer, or a TrustedHTML value. Without a sanitizer the column refuses to render HTML and falls back to escaped text.',
  expectedBehavior:
    'The Snippet column renders HTML through the demo sanitizer. Turn the sanitizer off to see escaped text and one warning.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'html',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'sanitizeHtml',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'GridOptions.sanitizer',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'TrustedHTML',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const allowed = new Set(['B', 'I', 'A', 'CODE']);
    const sanitizer = (html: string) => {
      const template = document.createElement('template');
      template.innerHTML = html;
      for (const element of [...template.content.querySelectorAll('*')]) {
        if (!allowed.has(element.tagName))
          element.replaceWith(element.textContent ?? '');
        else
          for (const attribute of [...element.attributes])
            if (attribute.name !== 'href')
              element.removeAttribute(attribute.name);
      }
      return template.innerHTML;
    };
    const warnings: string[] = [];
    const onWarning = (m: string) => {
      warnings.push(m);
    };
    let render = createHtmlCells({ sanitizer, onWarning });
    const samples = [
      '<b>Bold</b> and <i>italic</i>',
      '<a href="https://example.com">safe link</a>',
      '<a href="javascript:alert(1)">unsafe link</a>',
      '<code>npm install</code><img src=x onerror=alert(1)>',
    ];
    const demo = mountGridDemo(target, {
      label: 'Snippets',
      data: Array.from({ length: 20 }, (_, i) => ({
        id: i,
        html: samples[i % 4]!,
      })),
      columns: [{ id: 'html', field: 'html', header: 'Snippet', width: 420 }],
      renderCell(host, row) {
        render(host, row.html);
        return true;
      },
    });
    const out = demo.code('Warnings');
    demo.toggle('Use sanitizer', true, (on) => {
      render = createHtmlCells(on ? { sanitizer, onWarning } : { onWarning });
      demo.view.refresh();
      queueMicrotask(() => (out.textContent = warnings.join('\n')));
    });
  },
} satisfies Example;
