import type { Example } from '../../lib/examples.js';
import {
  labelled,
  mountTree,
  TreeDataModel,
  type TreeDataNode,
  type TreeSelectDetail,
} from '../../lib/tree-demo.js';

interface Person {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  title: string;
  children?: Person[];
}

const PEOPLE: Person[] = [
  {
    id: 'p1',
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    title: 'CEO',
    children: [
      {
        id: 'p2',
        firstName: 'Grace',
        lastName: 'Hopper',
        email: 'grace@example.com',
        title: 'CTO',
        children: [
          {
            id: 'p3',
            firstName: 'Alan',
            lastName: 'Turing',
            email: 'alan@example.com',
            title: 'Staff engineer',
          },
          {
            id: 'p4',
            firstName: '<i>Eve</i>',
            lastName: 'Markup',
            email: 'eve@example.com',
            title: 'Engineer',
          },
        ],
      },
      {
        id: 'p5',
        firstName: 'Katherine',
        lastName: 'Johnson',
        email: 'katherine@example.com',
        title: 'CFO',
      },
    ],
  },
];

const formatName =
  (locale: string) =>
  (person: Person): string => {
    const last =
      locale === 'tr-TR'
        ? person.lastName.toLocaleUpperCase(locale)
        : person.lastName;
    return locale === 'ja-JP'
      ? `${last} ${person.firstName}`
      : `${last}, ${person.firstName}`;
  };

const source = `import { TreeDataModel } from '@warlockcode/warui-core';

const tree = new TreeDataModel({
  data: people,
  // Visible text: "Lastname, Firstname"
  nodeLabel: (person) => person.lastName + ', ' + person.firstName,
  // Optional: richer accessible name, the visible text does not change
  nodeAriaLabel: (person, node) => node.label + ', ' + person.title,
});

// Changing nodeLabel keeps expansion and selection (they are stored by key).
tree.setOptions({ nodeLabel: 'email' });

// Labels are plain text. Render them with textContent, never as HTML.`;

export default {
  featureId: 'TREE-A01-F03',
  title: 'Configurable label accessor',
  description:
    'Resolve each node label from a field or a function, and optionally give screen readers a richer accessible name.',
  expectedBehavior:
    'Labels update immediately when the mode changes without collapsing nodes or losing the selection. With the aria label on, the visible text stays short while the accessible name includes the title. Markup-like text is shown literally. Type-ahead matches the visible label.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'nodeLabel',
      description:
        "A field path or a function (item, node) => string. Defaults to 'label'. Non-string results go through String(); null and undefined render as an empty label and emit a development warning.",
      type: 'string | ((item: T, node: TreeDataNode<T>) => unknown)',
    },
    {
      kind: 'Property',
      name: 'nodeAriaLabel',
      description:
        'Overrides the accessible name (aria-label) without changing the visible text. Falls back to the label when it yields nothing.',
      type: 'string | ((item: T, node: TreeDataNode<T>) => unknown)',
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
    const group = 'tree-label-mode';
    const makeRadio = (value: string, text: string, checked: boolean) => {
      const input = doc.createElement('input');
      input.type = 'radio';
      input.name = group;
      input.value = value;
      input.checked = checked;
      return { input, label: labelled(doc, text, input) };
    };
    const byField = makeRadio('field', 'Field', false);
    const byFunction = makeRadio('function', 'Function (Last, First)', true);
    const field = doc.createElement('select');
    for (const name of ['firstName', 'email', 'title']) {
      field.add(new Option(name, name));
    }
    const locale = doc.createElement('select');
    for (const name of ['en-US', 'tr-TR', 'ja-JP']) {
      locale.add(new Option(name, name));
    }
    const aria = doc.createElement('input');
    aria.type = 'checkbox';
    const name = doc.createElement('output');
    name.setAttribute('aria-label', 'Accessible name of the selected node');

    const model = new TreeDataModel<Person>({ data: PEOPLE });
    const view = mountTree(doc, model, { name: 'Organization' });

    const announce = () => {
      const selected = view.element.querySelector('[aria-selected="true"]');
      name.value = `Accessible name: ${
        selected?.getAttribute('aria-label') ?? 'none selected'
      }`;
    };
    const apply = () => {
      field.disabled = byFunction.input.checked;
      locale.disabled = byField.input.checked;
      model.setOptions({
        nodeLabel: byFunction.input.checked
          ? formatName(locale.value)
          : field.value,
        nodeAriaLabel: aria.checked
          ? (person: Person, node: TreeDataNode<Person>) =>
              `${node.label}, ${person.title}`
          : undefined,
      });
      view.refresh();
      announce();
    };

    for (const control of [
      byField.input,
      byFunction.input,
      field,
      locale,
      aria,
    ]) {
      control.addEventListener('change', apply);
    }
    view.element.addEventListener('select', (event) => {
      void (event as CustomEvent<TreeSelectDetail>).detail;
      announce();
    });

    target.append(
      byField.label,
      byFunction.label,
      labelled(doc, 'Field', field),
      labelled(doc, 'Locale', locale),
      labelled(doc, 'Richer aria label (adds title)', aria),
      view.element,
      name,
    );
    model.expandAll();
    apply();
  },
} satisfies Example;