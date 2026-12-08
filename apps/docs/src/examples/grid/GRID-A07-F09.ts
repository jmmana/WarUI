import { createLinkColumn, type LinkColumn } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Company {
  id: number;
  name: string;
  website: string;
  industry: string;
}

const companies: Company[] = [
  {
    id: 1,
    name: 'Acme Corp',
    website: 'https://acme.example/',
    industry: 'Manufacturing',
  },
  {
    id: 2,
    name: 'Globex',
    website: 'https://globex.example/about',
    industry: 'Energy',
  },
  { id: 3, name: 'Initech', website: '/crm/companies/3', industry: 'Software' },
  {
    id: 4,
    name: 'Umbrella',
    website: 'mailto:hello@umbrella.example',
    industry: 'Biotech',
  },
  {
    id: 5,
    name: 'Malicious Inc',
    website: 'javascript:alert(1)',
    industry: 'Unknown',
  },
  {
    id: 6,
    name: 'Obfuscated Ltd',
    website: 'java%73cript:alert(1)',
    industry: 'Unknown',
  },
];

const source = `const link = createLinkColumn({
  hrefField: 'website',
  linkText: (row) => row.name,
  target: '_blank',
  routerAdapter: { navigate: (href) => router.push(href) },
  onLinkClick: ({ href }) => track(href),
});
link.renderCell(cell, row);`;

export default {
  featureId: 'GRID-A07-F09',
  title: 'Link column type with safe URLs',
  description:
    'A companies grid whose website column renders safe links and blocks javascript: and data: URLs.',
  expectedBehavior:
    'Safe URLs render as links. Malicious URLs render as plain text with a blocked indicator. In router mode a plain click is intercepted and fires onLinkClick without a page load.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createLinkColumn',
      description: 'Creates the link column renderer.',
    },
    {
      kind: 'Property',
      name: 'allowedProtocols',
      description: 'Allowed schemes. Defaults to http, https, mailto and tel.',
    },
    {
      kind: 'Property',
      name: 'target',
      description: '_self or _blank. _blank adds rel noopener noreferrer.',
    },
    {
      kind: 'Property',
      name: 'routerAdapter',
      description: 'Client-side navigation for plain clicks.',
    },
    {
      kind: 'Property',
      name: 'onLinkClick',
      description: 'Called for every link click.',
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
    const demo = mountGridDemo<Company>(target, {
      label: 'Companies',
      height: 300,
      data: companies,
      columns: [
        { id: 'name', header: 'Company', field: 'name' },
        { id: 'website', header: 'Website', field: 'website' },
        { id: 'industry', header: 'Industry', field: 'industry' },
      ],
      gridOptions: {
        getRowId: (row) => String(row.id),
        defaultColDef: { sortable: true },
      },
    });
    const result = demo.output('Link click', 'No clicks yet', 'Link events');
    let linkTarget: '_self' | '_blank' = '_self';
    let protocols = ['http', 'https', 'mailto', 'tel'];
    let useRouter = false;
    let indicator = true;
    let link: LinkColumn<Company>;
    const build = () => {
      link = createLinkColumn<Company>({
        hrefField: 'website',
        linkText: (row) => row.name,
        target: linkTarget,
        allowedProtocols: protocols,
        showBlockedIndicator: indicator,
        ...(useRouter && {
          routerAdapter: { navigate: () => undefined },
        }),
        onLinkClick: ({ href, routed }) => {
          result.value = routed
            ? `Router navigated to ${href}`
            : `Native navigation to ${href}`;
        },
      });
    };
    build();
    const column =
      demo.grid.getColumns().findIndex((c) => c.id === 'website') + 1;
    const gridElement = demo.view.gridElement;
    const observer = new MutationObserver(() => decorate());
    function decorate() {
      observer.disconnect();
      const rows = demo.grid.getVisibleRows();
      for (const cell of gridElement.querySelectorAll<HTMLElement>(
        `[role="gridcell"][aria-colindex="${column}"]`,
      )) {
        if (cell.querySelector('[data-wlink]')) continue;
        const index =
          Number(cell.closest('[role="row"]')?.getAttribute('aria-rowindex')) -
          2;
        const row = rows[index];
        if (row) link.renderCell(cell, row);
      }
      observer.observe(gridElement, { childList: true, subtree: true });
    }
    const redo = () => {
      build();
      for (const cell of gridElement.querySelectorAll<HTMLElement>(
        '[data-wlink]',
      ))
        cell.parentElement?.replaceChildren();
      decorate();
    };
    gridElement.addEventListener('keydown', (event) => {
      const cell = (event.target as HTMLElement).closest<HTMLElement>(
        '[role="gridcell"]',
      );
      if (cell) link.handleCellKeydown(event, cell);
    });
    demo.select(
      'Target',
      [
        ['_self', '_self'],
        ['_blank', '_blank'],
      ],
      (value) => {
        linkTarget = value === '_blank' ? '_blank' : '_self';
        redo();
      },
    );
    demo.input('Allowed protocols', { value: protocols.join(',') }, (value) => {
      protocols = value
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      redo();
    });
    demo.toggle('Use router adapter', false, (on) => {
      useRouter = on;
      redo();
    });
    demo.toggle('Show blocked-URL indicator', true, (on) => {
      indicator = on;
      redo();
    });
    decorate();
  },
} satisfies Example;
