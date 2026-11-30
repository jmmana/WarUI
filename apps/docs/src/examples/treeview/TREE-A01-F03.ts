import type { Example } from '../../lib/examples.js';
import {
  checkboxOf,
  createLog,
  labelled,
  selectOf,
  TreeDemoView,
  wireLog,
} from '../../lib/tree-demo.js';

interface Person {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  title: string;
  reports?: Person[];
}

const people: Person[] = [
  {
    id: 'p1',
    firstName: 'Ingrid',
    lastName: 'Iyigün',
    email: 'ingrid@example.com',
    title: 'CEO',
    reports: [
      {
        id: 'p2',
        firstName: 'Ali',
        lastName: 'Işık',
        email: 'ali@example.com',
        title: 'CTO',
        reports: [
          {
            id: 'p4',
            firstName: 'Zoe',
            lastName: 'Nguyen',
            email: 'zoe@example.com',
            title: '<em>Intern</em>',
          },
        ],
      },
      {
        id: 'p3',
        firstName: 'Mia',
        lastName: 'Ström',
        email: 'mia@example.com',
        title: 'CFO',
      },
    ],
  },
];

const source = `import { buildTreeData } from '@warlockcode/warui-core';

const tree = buildTreeData(people, {
  nodeChildren: 'reports',
  // Visible text: "LASTNAME, Firstname"
  nodeLabel: (person) => \`\${person.lastName.toLocaleUpperCase('en')}, \${person.firstName}\`,
  // Accessible name: richer than the visible text
  nodeAriaLabel: (person, node) => \`\${node.label}, \${person.title}\`,
});

tree.roots[0]?.label; // 'IYIGÜN, Ingrid'
tree.roots[0]?.ariaLabel; // 'IYIGÜN, Ingrid, CEO'`;

export default {
  featureId: 'TREE-A01-F03',
  title: 'Configurable label accessor',
  description:
    'Resolve node text from a field path or a function, and optionally give screen readers a richer accessible name.',
  expectedBehavior:
    'Labels update immediately when the mode changes, and expansion and selection are kept. With the aria label on, the visible text stays short while screen readers announce the job title too. Type-ahead matches the visible label. Markup-like text (the "title" field of one person) is shown literally.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'nodeLabel',
      type: 'string | ((item: T, node: TreeDataNode<T>) => unknown)',
      description:
        'Field path or function. Results are converted with String(); null or undefined give an empty label and a development warning. Labels are plain text, never markup.',
    },
    {
      kind: 'Option',
      name: 'nodeAriaLabel',
      type: 'string | ((item: T, node: TreeDataNode<T>) => unknown)',
      description:
        'Overrides the accessible name without changing the visible text. When it does not resolve to text, the label is used.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    let mode = 'function';
    let field = 'firstName';
    let aria = false;
    let locale = 'en';

    const view = new TreeDemoView<Person>(doc);
    const log = createLog(doc);
    wireLog(view, log);

    const refresh = (): void => {
      view.bind(people, {
        nodeChildren: 'reports',
        nodeLabel:
          mode === 'function'
            ? (person: Person) =>
                `${person.lastName.toLocaleUpperCase(locale)}, ${person.firstName}`
            : field,
        ...(aria
          ? {
              nodeAriaLabel: (person: Person, node: { label: string }) =>
                `${node.label}, ${person.title}`,
            }
          : {}),
      });
    };

    target.append(
      labelled(doc, 'Label mode', selectOf(doc, ['function', 'field'], mode, (v) => {
        mode = v;
        refresh();
      })),
      labelled(
        doc,
        'Field',
        selectOf(doc, ['firstName', 'email', 'title'], field, (v) => {
          field = v;
          refresh();
        }),
      ),
      labelled(doc, 'Separate aria label (adds job title)', checkboxOf(doc, aria, (v) => {
        aria = v;
        refresh();
      })),
      labelled(doc, 'Locale', selectOf(doc, ['en', 'tr', 'de'], locale, (v) => {
        locale = v;
        refresh();
      })),
      view.element,
      log.element,
    );
    refresh();
    view.expandAll();
  },
} satisfies Example;