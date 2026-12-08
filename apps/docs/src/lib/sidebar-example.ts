import type { WarSidebar, WarSidebarItem } from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Example } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-sidebar',
  names: {
    html: 'war-sidebar',
    react: 'WarSidebar',
    angular: 'war-sidebar-angular',
    vue: 'WarSidebar',
    blazor: 'WarSidebar',
  },
});

const items: readonly WarSidebarItem[] = [
  { id: 'home', label: 'Home', href: '#home', icon: '⌂' },
  { id: 'courses', label: 'Courses', href: '#courses', icon: '▤' },
  { id: 'users', label: 'Users', href: '#users', group: 'Admin', icon: '☺' },
  {
    id: 'reports',
    label: 'Reports',
    group: 'Admin',
    badge: 'soon',
    disabled: true,
  },
];

interface Feature {
  title: string;
  text: string;
  attributes?: readonly Attribute[];
  content?: string;
  setup?(element: WarSidebar, target: HTMLElement): void;
}

function button(target: HTMLElement, label: string, action: () => void) {
  const node = target.ownerDocument.createElement('war-button');
  node.type = 'button';
  node.textContent = label;
  node.addEventListener('click', action);
  target.append(node);
}

const opener = (element: WarSidebar, target: HTMLElement) =>
  button(target, 'Open menu', () => {
    element.open = true;
  });

const features: Record<string, Feature> = {
  'A01-F01': {
    title: 'Items from markup and data',
    text: 'Child links become items; the items property replaces them.',
    content:
      '<a href="#one" data-id="one">One</a><a href="#two" data-id="two">Two</a>',
  },
  'A01-F02': {
    title: 'Groups and section headings',
    text: 'Items with the same group sit under one heading.',
  },
  'A01-F04': {
    title: 'Header and brand area',
    text: 'The header slot sits above the items.',
    content: '<strong slot="header">Acme Academy</strong>',
  },
  'A01-F05': {
    title: 'Footer and user area',
    text: 'The footer slot sits below the items.',
    content: '<span slot="footer">Signed in as Ada</span>',
  },
  'A01-F06': {
    title: 'Icons, images and avatars',
    text: 'Items take a glyph, an image or a rounded avatar.',
  },
  'A01-F09': {
    title: 'Disabled and hidden items',
    text: 'Reports is disabled and marked as coming soon.',
  },
  'A02-F01': {
    title: 'Collapse to icons',
    text: 'Collapsed items keep their name and show it as a tooltip.',
    attributes: [['collapsible', true]],
  },
  'A02-F03': {
    title: 'Overlay mode with backdrop',
    text: 'The sidebar floats over the page; the backdrop or Escape closes it.',
    attributes: [['overlay', true]],
    setup: opener,
  },
  'A03-F01': {
    title: 'Active item highlighting',
    text: 'The current item is highlighted and marked as the current page.',
    attributes: [['active', 'courses']],
  },
  'A03-F02': {
    title: 'Links and router integration',
    text: 'Cancel war-navigate to route inside the application.',
    setup(element) {
      element.addEventListener('war-navigate', (event) => {
        event.preventDefault();
        element.active = (event as CustomEvent<{ id: string }>).detail.id;
      });
    },
  },
  'A04-F03': {
    title: 'Responsive breakpoints',
    text: 'Below the breakpoint the sidebar becomes an overlay.',
    attributes: [['breakpoint', '768']],
    setup: opener,
  },
  'A07-F01': {
    title: 'Role and accessible name',
    text: 'The sidebar is a navigation landmark named by its label.',
  },
  'A07-F02': {
    title: 'Keyboard map',
    text: 'Tab, arrows, Home and End move between items; Enter activates.',
  },
  'A07-F03': {
    title: 'Focus management',
    text: 'Opening the overlay traps focus; closing returns it to the opener.',
    attributes: [['overlay', true]],
    setup: opener,
  },
  'A08-F02': {
    title: 'Light, dark and auto themes',
    text: 'Colors follow the theme of the surrounding region.',
    attributes: [['active', 'home']],
    setup(_element, target) {
      for (const theme of ['light', 'dark', 'auto'])
        button(target, theme, () => {
          target.dataset.theme = theme;
        });
    },
  },
  'A10-F02': {
    title: 'React integration',
    text: 'The React wrapper takes items and reports onNavigate.',
  },
};

export function sidebarExample(featureId: string): Example {
  const feature = features[featureId.replace('SIDE-', '')];
  if (!feature) throw new Error(`Unknown feature ${featureId}`);
  const attributes: readonly Attribute[] = [
    ['label', 'Main'],
    ...(feature.attributes ?? []),
  ];
  return example(
    {
      featureId,
      title: feature.title,
      description: feature.text,
      expectedBehavior: feature.text,
      controls: [],
      render(target) {
        const element = create(
          target.ownerDocument,
          '',
          attributes,
        ) as WarSidebar;
        element.innerHTML = feature.content ?? '';
        if (featureId !== 'SIDE-A01-F01')
          element.items =
            featureId === 'SIDE-A01-F06'
              ? [
                  ...items,
                  {
                    id: 'me',
                    label: 'Ada',
                    image: 'https://i.pravatar.cc/48?u=ada',
                    avatar: true,
                  },
                ]
              : items;
        target.append(element);
        feature.setup?.(element, target);
      },
    },
    (frame) =>
      featureId === 'SIDE-A10-F02' && frame === 'react'
        ? '<WarSidebar items={items} currentPath={pathname} onNavigate={(event) => { event.preventDefault(); navigate(event.detail.href); }} />'
        : source(frame, feature.content ?? '', attributes),
  );
}
