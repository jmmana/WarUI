import type { Example } from '../../lib/examples.js';
import {
  createHeaderTemplates,
  type HeaderRenderer,
} from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source =
  "import { createHeaderTemplates } from '@warlockcode/warui-core';\nimport { createPeopleGrid, mountGridDemo } from './_demo/index.js';\n\n    const grid = createPeopleGrid(200);\n    grid.setColumnWidth('age', 190);\n    grid.setColumnWidth('balance', 200);\n    let say = (_text: string) => {};\n    const header = (subtitle: string): HeaderRenderer => (host, props) => {\n      const title = document.createElement('strong');\n      title.textContent = props.header + (props.sortState ? ` (${props.sortState})` : '');\n      const small = document.createElement('small');\n      small.textContent = ` ${subtitle} `;\n      const button = document.createElement('button');\n      button.type = 'button';\n      button.textContent = 'i';\n      button.dataset.warNoSort = '';\n      button.setAttribute('aria-label', `About ${props.header}`);\n      button.addEventListener('click', () => say(`${props.header}: ${subtitle}`));\n      host.append(title, small, button);\n    };\n    const templates = createHeaderTemplates({\n      renderers: { age: header('years'), balance: header('USD') },\n      getHeader: (id) => grid.getColumns().find((c) => c.id === id)?.header ?? id,\n      getSort: (id) => grid.getSortModel().find((s) => s.columnId === id)?.direction ?? null,\n      toggleSort: (id) => grid.toggleSort(id),\n    });\n    const demo = mountGridDemo(target, {\n      grid,\n      decorateHeader: (cell, columnId) => void templates(cell, columnId),\n    });\n    const out = demo.output('Header info', 'Press an info button');\n    say = (text) => {\n      out.value = text;\n    };";

export default {
  featureId: 'GRID-A07-F17',
  title: 'Custom header templates',
  description:
    '`headerRenderer` replaces header content with a framework component while still receiving the sort state, filter state and menu hooks. Built-in sort, resize and menu affordances can stay active or be fully delegated to the template. Header groups support their own templates.',
  expectedBehavior:
    'Salary and Score headers show a title, a subtitle and an info button. Clicking the header sorts; the info button does not.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'headerRenderer',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'headerGroupRenderer',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'HeaderRendererProps',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'sortState',
      description: 'Specified surface; shown here with the headless kit.',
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
    const grid = createPeopleGrid(200);
    grid.setColumnWidth('age', 190);
    grid.setColumnWidth('balance', 200);
    let say = (_text: string) => {};
    const header =
      (subtitle: string): HeaderRenderer =>
      (host, props) => {
        const title = document.createElement('strong');
        title.textContent =
          props.header + (props.sortState ? ` (${props.sortState})` : '');
        const small = document.createElement('small');
        small.textContent = ` ${subtitle} `;
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'i';
        button.dataset.warNoSort = '';
        button.setAttribute('aria-label', `About ${props.header}`);
        button.addEventListener('click', () =>
          say(`${props.header}: ${subtitle}`),
        );
        host.append(title, small, button);
      };
    const templates = createHeaderTemplates({
      renderers: { age: header('years'), balance: header('USD') },
      getHeader: (id) =>
        grid.getColumns().find((c) => c.id === id)?.header ?? id,
      getSort: (id) =>
        grid.getSortModel().find((s) => s.columnId === id)?.direction ?? null,
      toggleSort: (id) => grid.toggleSort(id),
    });
    const demo = mountGridDemo(target, {
      grid,
      decorateHeader: (cell, columnId) => void templates(cell, columnId),
    });
    const out = demo.output('Header info', 'Press an info button');
    say = (text) => {
      out.value = text;
    };
  },
} satisfies Example;
