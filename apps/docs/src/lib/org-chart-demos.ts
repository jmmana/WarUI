import {
  chartExamples,
  check,
  choice,
  q,
  watch,
  type ChartDemo,
  type ChartElement,
} from './chart-demo.js';
import type { WarOrgChart } from '@warlockcode/warui';
import {
  warOrgChartAngularAccessor,
  warOrgChartBlazorBridge,
  warOrgChartHydrationMatches,
  warOrgChartLazyFeature,
  warOrgChartStaticMarkup,
} from '@warlockcode/warui/components/org-chart/org-chart-integration.js';
import { titles } from './org-chart-titles.js';

const person = (
  id: string,
  name: string,
  title: string,
  parent: string | undefined,
  dept: string,
  cost: number,
  extra: object = {},
) => ({
  id,
  name,
  title,
  parent,
  dept,
  cost,
  site: id.length % 2 ? 'Madrid' : 'Lima',
  ...extra,
});

const people = [
  person('ceo', 'Ada Lovelace', 'CEO', undefined, 'Executive', 300, {
    badge: 'HQ',
    tags: ['strategy'],
  }),
  person('cto', 'Grace Hopper', 'CTO', 'ceo', 'Engineering', 220, {
    tags: ['strategy', 'security'],
  }),
  person('cfo', 'Katherine Johnson', 'CFO', 'ceo', 'Finance', 210),
  person('cmo', 'Hedy Lamarr', 'CMO', 'ceo', 'Marketing', 190, {
    badge: 'new',
  }),
  person('eng1', 'Linus Torvalds', 'Platform lead', 'cto', 'Engineering', 150, {
    tags: ['security'],
  }),
  person('eng2', 'Margaret Hamilton', 'Apps lead', 'cto', 'Engineering', 150),
  person('dev1', 'Dennis Ritchie', 'Developer', 'eng1', 'Engineering', 100, {
    tags: ['security'],
  }),
  person('dev2', 'Barbara Liskov', 'Developer', 'eng1', 'Engineering', 105),
  person('dev3', 'Ken Thompson', 'Developer', 'eng2', 'Engineering', 98),
  person('open', 'Open role', 'Designer', 'eng2', 'Engineering', 90, {
    vacant: true,
  }),
  person('fin1', 'Radia Perlman', 'Controller', 'cfo', 'Finance', 120),
  person('mk1', 'Tim Berners-Lee', 'Brand manager', 'cmo', 'Marketing', 110),
  person('mk2', 'Donald Knuth', 'Analyst', 'cmo', 'Marketing', 95),
];
const nested = (id: string): object => ({
  ...people.find((p) => p.id === id)!,
  parent: undefined,
  children: people.filter((p) => p.parent === id).map((p) => nested(p.id)),
});
const next = people
  .filter((p) => p.id !== 'mk2')
  .map((p) => (p.id === 'dev3' ? { ...p, parent: 'eng1' } : p))
  .concat([
    person('ai1', 'Fei-Fei Li', 'ML engineer', 'cto', 'Engineering', 160),
  ]);
const face = (colour: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="${colour}"/><circle cx="16" cy="13" r="6" fill="white"/><path d="M5 32a11 11 0 0 1 22 0z" fill="white"/></svg>`)}`;
const big = (count: number) =>
  Array.from({ length: count }, (_, i) =>
    person(
      `n${i}`,
      `Person ${i}`,
      `Role ${i % 7}`,
      i ? `n${Math.floor((i - 1) / 4)}` : undefined,
      ['A', 'B', 'C'][i % 3]!,
      i,
    ),
  );
const log = (element: ChartElement, out: HTMLElement, events: string[]) => {
  const lines: string[] = [];
  for (const name of events)
    element.addEventListener(name, (e: Event) => {
      const detail = (e as CustomEvent).detail as {
        key?: string;
        kind?: string;
      };
      lines.unshift(
        `${name}${detail?.key ? ` ${detail.key}` : ''}${detail?.kind ? ` (${detail.kind})` : ''}`,
      );
      out.textContent = lines.slice(0, 6).join('\n');
    });
};
const marksOf = (e: ChartElement) =>
  q(e, '.mark')
    .map((m) => m.dataset['key'])
    .join(', ');
const select = { selectionMode: 'multiple' };

const demos: Record<string, ChartDemo> = {
  'A01-F01': {
    expected:
      'Flat records with parent ids, nested records and several roots draw the same kind of tree.',
    controls: [
      choice('shape', 'Data shape', 'flat', ['flat', 'nested', 'forest']),
    ],
    from: (v) => ({
      data:
        v.shape === 'nested'
          ? [nested('ceo')]
          : v.shape === 'forest'
            ? people
                .map((p) =>
                  p.parent === 'ceo' ? { ...p, parent: undefined } : p,
                )
                .filter((p) => p.id !== 'ceo')
            : people,
    }),
  },
  'A01-F02': {
    expected:
      'Each record carries its reports in a children list; ids are optional and fall back to names.',
    props: { data: [nested('ceo')] },
    code: "element.data = [{ name: 'Ada', children: [{ name: 'Grace' }] }];",
  },
  'A01-F03': {
    expected:
      'Records without a manager become roots side by side; a virtual root joins them under one parent.',
    controls: [check('virtual', 'Virtual root', true)],
    from: (v) => ({
      data: people.map((p) =>
        p.id === 'cmo' ? { ...p, parent: undefined } : p,
      ),
      virtualRoot: v.virtual ? 'Whole company' : '',
    }),
  },
  'A01-F04': {
    expected:
      'Dotted lines join people who work together without reporting to each other.',
    controls: [check('dotted', 'Dotted lines', true)],
    from: (v) => ({
      links: v.dotted
        ? [
            { from: 'dev2', to: 'mk1', label: 'Brand project' },
            { from: 'fin1', to: 'dev3', label: 'Budget review' },
          ]
        : [],
    }),
  },
  'A01-F07': {
    expected:
      'Records without an id are keyed by a function; the keys appear below and in events.',
    props: {
      keyFn: (r: { email: string }) => r.email,
      parentField: 'boss',
      data: [
        { email: 'ada@x.org', name: 'Ada' },
        { email: 'grace@x.org', name: 'Grace', boss: 'ada@x.org' },
        { email: 'alan@x.org', name: 'Alan', boss: 'ada@x.org' },
      ],
    },
    setup: ({ element, panel }) =>
      void watch(element, panel('Keys'), () => marksOf(element)),
  },
  'A01-F08': {
    expected: 'Any record field can be listed on the node card.',
    controls: [check('extra', 'Show department and site', true)],
    from: (v) => ({
      fields: v.extra ? ['dept', 'site'] : [],
      nodeHeight: v.extra ? 84 : 64,
    }),
  },
  'A01-F09': {
    expected:
      'Open positions are drawn dashed with a question mark and do not count as people.',
    props: { table: 'visible' },
    setup: ({ element, panel }) =>
      void watch(element, panel('Stats'), () => {
        const stats = element.getStats();
        return `${stats.nodes} positions, ${stats.vacant} vacant`;
      }),
  },
  'A01-F10': {
    expected:
      'Collapsed branches show how many people they hide; each node knows its total.',
    props: { table: 'visible' },
    setup: ({ element, button, panel }) => {
      watch(
        element,
        panel('Totals'),
        () =>
          element
            .getItems()
            .slice(0, 5)
            .map(
              (i: { label: string; value: number }) => `${i.label}: ${i.value}`,
            )
            .join('\n'),
        ['war-toggle'],
      );
      button('Collapse all', () => element.collapseAll());
      button('Expand all', () => element.expandAll());
    },
  },
  'A01-F11': {
    expected:
      'Each snapshot is one date of the organisation; the slider moves through them.',
    props: {
      frames: [
        { label: 'January', data: people.slice(0, 7) },
        { label: 'June', data: people.slice(0, 10) },
        { label: 'December', data: next },
      ],
    },
  },
  'A01-F12': {
    expected:
      'A missing manager, a loop, a repeated id and a record without a name are reported and left out.',
    props: {
      data: [
        { id: 'a', name: 'Ada' },
        { id: 'b', name: 'Bo', parent: 'a' },
        { id: 'c', name: 'Cy', parent: 'nobody' },
        { id: 'x', name: 'X', parent: 'y' },
        { id: 'y', name: 'Y', parent: 'x' },
        { id: 'a', name: 'Ada again' },
        { role: 'no name' },
      ],
    },
    setup: ({ element, panel }) =>
      void watch(element, panel('validate()'), () =>
        element
          .validate()
          .map((i: { message: string }) => i.message)
          .join('\n'),
      ),
  },

  'A02-F01': {
    expected:
      'The tree grows downwards, upwards, towards the end or towards the start; connectors follow.',
    controls: [
      choice('o', 'Direction', 'start-end', [
        'top-down',
        'bottom-up',
        'start-end',
        'end-start',
      ]),
    ],
    from: (v) => ({
      orientation: v.o,
      height: v.o === 'start-end' || v.o === 'end-start' ? 420 : 360,
    }),
  },
  'A02-F02': {
    expected: 'Gap between siblings and between levels.',
    controls: [
      choice('sibling', 'Sibling gap', '40', ['4', '20', '40']),
      choice('level', 'Level gap', '70', ['20', '44', '70']),
    ],
    from: (v) => ({ siblingGap: Number(v.sibling), levelGap: Number(v.level) }),
  },
  'A02-F03': {
    expected:
      'Reports of a manager in one row, or stacked in a column to save width.',
    controls: [choice('layout', 'Children', 'stack', ['row', 'stack'])],
    from: (v) => ({ childLayout: v.layout, height: 420 }),
  },
  'A02-F04': {
    expected: 'Right-angle, straight or curved connectors.',
    controls: [
      choice('style', 'Connectors', 'curve', ['elbow', 'straight', 'curve']),
    ],
    from: (v) => ({ connectorStyle: v.style }),
  },
  'A02-F05': {
    expected:
      'A manager sits centred over its reports or at the start of them.',
    controls: [choice('align', 'Alignment', 'start', ['center', 'start'])],
    from: (v) => ({ parentAlign: v.align }),
  },
  'A02-F06': {
    expected: 'Alternating bands name each level.',
    props: {
      levelBands: true,
      levelNames: ['Board', 'Directors', 'Leads', 'Team'],
    },
  },
  'A02-F07': {
    expected:
      'With auto-fit the whole chart scales to its box; fit() does it once.',
    controls: [
      check('auto', 'Auto fit', true),
      choice('w', 'Width', '28rem', ['20rem', '28rem', '100%']),
    ],
    from: (v) => ({ autoFit: v.auto, controls: true, height: 300 }),
    setup: ({ element, values }) =>
      void (element.style.maxInlineSize = String(values['w'])),
  },
  'A02-F08': {
    expected: 'Nodes have one fixed size, or a width that follows their text.',
    controls: [
      choice('mode', 'Node size', 'content', ['fixed', 'content']),
      choice('h', 'Height', '64', ['48', '64', '88']),
    ],
    from: (v) => ({
      sizeMode: v.mode,
      nodeHeight: Number(v.h),
      fields: ['site'],
    }),
  },
  'A02-F09': {
    expected: 'One branch is stacked while the rest of the chart keeps rows.',
    controls: [
      choice('who', 'Stacked branch', 'eng1', ['none', 'eng1', 'cmo']),
    ],
    from: (v) => ({
      layoutOverride: v.who === 'none' ? {} : { [String(v.who)]: 'stack' },
      height: 420,
    }),
  },
  'A02-F10': {
    expected:
      'Nodes glide to their new place when the direction or the branches change.',
    props: { animated: true },
    setup: ({ element, button }) => {
      button('Rotate', () => {
        const all = ['top-down', 'start-end', 'bottom-up', 'end-start'];
        element.orientation =
          all[(all.indexOf(element.orientation) + 1) % all.length];
      });
      button('Toggle Engineering', () => element.toggle('cto'));
    },
  },

  'A03-F01': {
    expected: 'A function decides the lines of every card.',
    controls: [choice('card', 'Template', 'contact', ['default', 'contact'])],
    from: (v) => ({
      nodeTemplate:
        v.card === 'contact'
          ? (r: {
              name: string;
              title: string;
              site: string;
              cost: number;
            }) => [r.name, r.title, `${r.site} · ${r.cost}k`]
          : undefined,
      nodeHeight: v.card === 'contact' ? 76 : 64,
    }),
  },
  'A03-F02': {
    expected: 'A photo when the record has one, initials when it does not.',
    props: {
      photoField: 'photo',
      data: people.map((p) =>
        p.id === 'ceo'
          ? { ...p, photo: face('#4a6fa5') }
          : p.id === 'cto'
            ? { ...p, photo: face('#c0763a') }
            : p,
      ),
    },
  },
  'A03-F03': {
    expected: 'Zoomed out, cards drop their details, then their text.',
    controls: [choice('zoom', 'Zoom', '0.5', ['1', '0.5', '0.3'])],
    from: (v) => ({ lod: true, zoom: Number(v.zoom), height: 260 }),
  },
  'A03-F04': {
    expected: 'A small badge on the card from a field.',
    props: { badgeField: 'badge' },
  },
  'A03-F05': {
    expected: 'Cards take their colour and legend entry from any field.',
    controls: [choice('by', 'Colour by', 'site', ['dept', 'site'])],
    from: (v) => ({ colorBy: v.by, legend: 'bottom' }),
  },
  'A03-F06': {
    expected:
      'The selected card is outlined; highlightPath() marks the chain of command up to the top.',
    props: select,
    setup: ({ element, button }) => {
      button('Chain of Dennis', () => element.highlightPath('dev1'));
      button('Clear', () => {
        element.highlightPath('');
        element.clearSelection();
      });
    },
  },
  'A03-F07': {
    expected:
      'The button on a card shows the people behind a collapsed branch.',
    controls: [
      check('button', 'Expand buttons', true),
      check('count', 'Show count', true),
    ],
    from: (v) => ({
      expandButton: v.button,
      showCount: v.count,
      collapsed: ['cto', 'cmo'],
    }),
  },
  'A03-F08': {
    expected: 'Hover or focus a card for its details.',
    props: {
      tooltipFormat: (m: {
        label: string;
        value: number;
        raw: { title: string; site: string };
      }) => `${m.label}, ${m.raw.title}, ${m.raw.site}: team of ${m.value}`,
    },
  },
  'A03-F09': {
    expected: 'Cards, pills or square boxes.',
    controls: [choice('shape', 'Shape', 'pill', ['card', 'pill', 'box'])],
    from: (v) => ({ shape: v.shape }),
  },
  'A03-F10': {
    expected: 'Rules outline the cards that match.',
    controls: [choice('rule', 'Rule', 'cost', ['cost', 'vacancies'])],
    from: (v) => ({
      highlightRules:
        v.rule === 'cost'
          ? [
              {
                when: (r: { cost: number }) => r.cost >= 150,
                color: 'var(--war-color-danger)',
                label: 'Cost 150k or more',
              },
            ]
          : [
              {
                when: (r: { vacant?: boolean }) => !!r.vacant,
                color: 'var(--war-color-warning)',
                label: 'Open',
              },
            ],
    }),
  },
  'A03-F12': {
    expected: 'Initials of the first reports are stacked on the manager card.',
    props: { avatarStack: true },
  },

  'A04-F01': {
    expected:
      'Each branch has its own button; expandAll() and collapseAll() change the whole chart.',
    setup: ({ element, button, panel }) => {
      watch(element, panel('Shown'), () => marksOf(element), ['war-toggle']);
      button('Toggle Engineering', () => element.toggle('cto'));
      button('Collapse all', () => element.collapseAll());
      button('Expand all', () => element.expandAll());
    },
  },
  'A04-F02': {
    expected: 'Branches marked with hasChildren are fetched when first opened.',
    props: {
      hasChildrenField: 'more',
      data: [
        { id: 'ceo', name: 'Ada Lovelace', title: 'CEO', more: true },
        {
          id: 'a',
          name: 'Division A',
          title: 'loads on demand',
          parent: 'ceo',
          more: true,
        },
        {
          id: 'b',
          name: 'Division B',
          title: 'loads on demand',
          parent: 'ceo',
          more: true,
        },
      ],
      collapsed: [],
      loadChildren: (r: { id: string }) =>
        new Promise<unknown[]>((done) =>
          setTimeout(
            () =>
              done(
                [1, 2].map((n) => ({
                  id: `${r.id}${n}`,
                  name: `${r.id.toUpperCase()}-${n}`,
                  title: 'Loaded team',
                  parent: r.id,
                })),
              ),
            400,
          ),
        ),
    },
    setup: ({ element, panel }) => {
      const out = panel('Events');
      log(element, out, ['war-load', 'war-toggle']);
    },
  },
  'A04-F03': {
    expected: 'Zoom buttons, the zoom property and fit().',
    props: { controls: true },
    controls: [choice('zoom', 'Zoom', '0.7', ['0.4', '0.7', '1', '1.5'])],
    from: (v) => ({ zoom: Number(v.zoom), controls: true }),
  },
  'A04-F04': {
    expected:
      'Drag the background to move the chart; the buttons set the pan directly.',
    props: { zoom: 1.2, height: 260 },
    setup: ({ element, button, panel }) => {
      watch(
        element,
        panel('pan'),
        () => element.pan.map(Math.round).join(', '),
        ['pointerup'],
      );
      button('Left', () => (element.pan = [-120, 0]));
      button('Reset', () => (element.pan = [0, 0]));
    },
  },
  'A04-F05': {
    expected: 'The overview map shows the whole chart and the part in view.',
    props: {
      data: big(40),
      minimap: true,
      zoom: 0.8,
      height: 300,
      controls: true,
    },
  },
  'A04-F06': {
    expected:
      'setRoot() shows one branch; the trail above the chart goes back up; focusNode() centres a person.',
    props: { breadcrumbs: true, height: 320 },
    setup: ({ element, button }) => {
      button('Show Engineering', () => element.setRoot('cto'));
      button('Show Platform', () => element.setRoot('eng1'));
      button('Back to all', () => element.setRoot(''));
    },
  },
  'A04-F08': {
    expected:
      'Click to select; Shift or Ctrl extends the selection. Selected keys are listed.',
    props: select,
    setup: ({ element, panel }) =>
      void watch(
        element,
        panel('selected'),
        () => element.selected.join(', ') || 'none',
        ['war-selection-change'],
      ),
  },
  'A04-F09': {
    expected:
      'Click, hover and context menu (right click or Shift+F10) each send an event; the menu can be replaced.',
    setup: ({ element, panel }) => {
      const out = panel('Events');
      log(element, out, ['war-item-click', 'war-item-hover', 'war-item-menu']);
    },
  },
  'A04-F10': {
    expected:
      'focusNode() opens the managers above a person, selects and centres them.',
    props: { data: big(60), zoom: 1, height: 280 },
    setup: ({ element, button }) => {
      button('Go to Person 37', () => element.focusNode('n37'));
      button('Go to Person 3', () => element.focusNode('n3'));
    },
  },
  'A04-F11': {
    expected: 'Show only the first levels of the tree.',
    controls: [choice('depth', 'Levels', '2', ['0', '1', '2', '3'])],
    from: (v) => ({ depth: Number(v.depth) }),
  },

  'A05-F01': {
    expected:
      'Drag a card onto another card to change its manager; a move into its own branch is refused.',
    props: { draggable: true },
    setup: ({ element, button, panel }) => {
      watch(
        element,
        panel('Dennis reports to'),
        () => element.relations('dev1').manager,
        ['war-change'],
      );
      button('Move Dennis under Hedy', () => element.move('dev1', 'cmo'));
      button('Undo', () => element.undo());
    },
  },
  'A05-F02': {
    expected:
      'add(), edit() and removeNode() change the records; the chart and the events follow.',
    setup: ({ element, button, panel }) => {
      let n = 0;
      log(element, panel('Events'), ['war-change']);
      button('Add under Grace', () =>
        element.add({ name: `Hire ${++n}`, title: 'New' }, 'cto'),
      );
      button('Rename Grace', () =>
        element.edit('cto', { name: 'Grace M. Hopper' }),
      );
      button('Remove Linus (reports move up)', () =>
        element.removeNode('eng1'),
      );
    },
  },
  'A05-F04': {
    expected: 'Every edit can be undone and redone.',
    setup: ({ element, button, panel }) => {
      const read = watch(
        element,
        panel('History'),
        () =>
          `undo ${element.canUndo ? 'available' : 'empty'}, redo ${element.canRedo ? 'available' : 'empty'}`,
        ['war-change'],
      );
      button('Remove Katherine', () => element.removeNode('cfo', true));
      button('Undo', () => {
        element.undo();
        read();
      });
      button('Redo', () => {
        element.redo();
        read();
      });
    },
  },
  'A05-F05': {
    expected: 'Type to mark matching people; branches that hide them open.',
    props: { collapsed: ['cto', 'cmo', 'cfo'] },
    setup: ({ element, doc, target, panel }) => {
      const input = doc.createElement('input');
      input.type = 'search';
      input.placeholder = 'Search name or title';
      input.setAttribute('aria-label', 'Search the chart');
      target.prepend(input);
      const out = panel('Matches');
      input.addEventListener('input', () => {
        const found = element.search(input.value);
        out.textContent = `${found.length} found: ${found.join(', ')}`;
      });
    },
  },
  'A05-F06': {
    expected: 'Filter by a field and either dim or hide the rest.',
    controls: [
      choice('dept', 'Department', 'Marketing', [
        'all',
        'Engineering',
        'Finance',
        'Marketing',
      ]),
      choice('mode', 'Others', 'dim', ['dim', 'hide']),
    ],
    from: (v) => ({
      filters: v.dept === 'all' ? {} : { dept: v.dept },
      filterMode: v.mode,
    }),
  },
  'A05-F07': {
    expected:
      'The chart downloads as SVG or PNG; print() opens the browser print dialog, which saves a PDF.',
    props: { exportName: 'org-chart' },
    setup: ({ element, button, panel }) => {
      const out = panel('Export');
      button('Download SVG', () => element.download('svg'));
      button('Download PNG', () =>
        element
          .download('png')
          .catch(() => (out.textContent = 'PNG needs a browser canvas')),
      );
      button('Print or save as PDF', () => {
        try {
          element.print();
        } catch {
          out.textContent = 'Printing needs a browser window';
        }
      });
    },
  },
  'A05-F08': {
    expected:
      'exportData() gives the records as JSON; importData() replaces them.',
    setup: ({ element, button, panel }) => {
      const out = panel('JSON');
      button(
        'Export',
        () => (out.textContent = element.exportData().slice(0, 420) + '…'),
      );
      button('Import two people', () => {
        const ok = element.importData(
          '[{"id":"a","name":"Imported boss"},{"id":"b","name":"Imported report","parent":"a"}]',
        );
        out.textContent = ok ? 'imported' : 'rejected';
      });
      button(
        'Import broken text',
        () =>
          (out.textContent = element.importData('{nope')
            ? 'imported'
            : 'rejected, nothing changed'),
      );
    },
  },
  'A05-F10': {
    expected:
      'Try changes in a scenario: moved and new people are marked; commit keeps them, discard restores the chart.',
    setup: ({ element, button, panel }) => {
      watch(
        element,
        panel('Changes'),
        () => JSON.stringify(element.getDiff()),
        ['war-change'],
      );
      button('Start scenario', () => element.startScenario());
      button('Move Ken under Linus', () => element.move('dev3', 'eng1'));
      button('Add a hire', () =>
        element.add({ name: 'Scenario hire', title: 'Developer' }, 'eng2'),
      );
      button('Commit', () => element.commit());
      button('Discard', () => element.discard());
    },
  },
  'A05-F11': {
    expected: 'Selection, branch, edit and load events as DOM events.',
    props: select,
    setup: ({ element, button, panel }) => {
      log(element, panel('Events'), [
        'war-selection-change',
        'war-toggle',
        'war-change',
        'war-item-click',
      ]);
      button('Toggle Engineering', () => element.toggle('cto'));
      button('Move Ken under Hedy', () => element.move('dev3', 'cmo'));
    },
  },
  'A05-F12': {
    expected:
      'The chart counts how it is used, in memory only; nothing is sent anywhere.',
    props: select,
    setup: ({ element, button, panel }) => {
      watch(element, panel('getUsage()'), () => element.getUsage(), [
        'war-selection-change',
        'war-toggle',
        'war-change',
      ]);
      button('Toggle Engineering', () => element.toggle('cto'));
      button('Search "ken"', () => element.search('ken'));
    },
  },

  'A06-F01': {
    expected: 'Managers with too many or too few direct reports are flagged.',
    props: { spanLimits: [2, 2] },
    setup: ({ element, panel }) =>
      void watch(element, panel('Flagged'), () =>
        element
          .getSpanIssues()
          .map(
            (i: { key: string; span: number; kind: string }) =>
              `${i.key}: ${i.span} (${i.kind})`,
          )
          .join('\n'),
      ),
  },
  'A06-F02': {
    expected: 'People and average span at each level.',
    setup: ({ element, panel }) =>
      void watch(element, panel('Layers'), () =>
        element
          .getLayers()
          .map(
            (l: { level: number; count: number; averageSpan: number }) =>
              `level ${l.level}: ${l.count} people, span ${l.averageSpan}`,
          )
          .join('\n'),
      ),
  },
  'A06-F03': {
    expected:
      'A number field is summed up the tree; collapse a branch and read its total in the table.',
    props: {
      rollupField: 'cost',
      unit: 'k',
      table: 'visible',
      collapsed: ['cto'],
    },
  },
  'A06-F05': {
    expected:
      'Select a person to see their manager, peers, reports and chain of command.',
    props: select,
    setup: ({ element, panel }) =>
      void watch(
        element,
        panel('relations()'),
        () =>
          element.selected[0]
            ? element.relations(element.selected[0])
            : 'Select a person',
        ['war-selection-change'],
      ),
  },
  'A06-F06': {
    expected:
      'The shortest path between two people goes through their closest common manager.',
    setup: ({ element, button, panel }) => {
      const out = panel('Path');
      const trace = (a: string, b: string) => () => {
        const path = element.tracePath(a, b);
        element.highlightKeys = path;
        out.textContent = path.join(' → ');
      };
      button('Dennis to Tim', trace('dev1', 'mk1'));
      button('Ken to Barbara', trace('dev3', 'dev2'));
    },
  },
  'A06-F07': {
    expected:
      'Against an earlier structure, new and moved people are marked and listed.',
    props: { data: next, compareData: people },
    setup: ({ element, panel }) =>
      void watch(element, panel('getDiff()'), () => element.getDiff()),
  },
  'A06-F08': {
    expected:
      'Tags are shown on the cards; a tag filter keeps only the people who have it.',
    controls: [
      choice('tag', 'Tag', 'security', ['none', 'security', 'strategy']),
    ],
    from: (v) => ({
      tagsField: 'tags',
      tagFilter: v.tag === 'none' ? '' : v.tag,
      nodeHeight: 76,
    }),
  },
  'A06-F09': {
    expected:
      'The legend explains the colours and hides a whole category when clicked.',
    props: { colorBy: 'dept', legend: 'end' },
  },
  'A01-F05': {
    expected:
      'The assistant sits on the executive card instead of taking a place in the reporting row.',
    props: {
      assistantField: 'assistant',
      data: [
        ...people,
        person('pa', 'Ann Assistant', 'Assistant', 'ceo', 'Executive', 60, {
          assistant: true,
        }),
      ],
      nodeHeight: 72,
    },
    controls: [check('on', 'Assistants on the card', true)],
    from: (v) => ({ assistantField: v.on ? 'assistant' : '' }),
    setup: ({ element, panel }) =>
      void watch(element, panel('getAssistants(ceo)'), () =>
        element.getAssistants('ceo').join(', '),
      ),
  },
  'A01-F06': {
    expected:
      'Nodes of one department sit inside a labelled region; the region follows when people move.',
    props: { groupField: 'dept' },
    controls: [check('on', 'Group by department', true)],
    from: (v) => ({ groupField: v.on ? 'dept' : '' }),
  },
  'A04-F07': {
    expected:
      'Tab to a node, then Up goes to the manager, Down to the first report, Left and Right to peers, Home to the top, + opens or closes the branch.',
    props: { treeKeys: true },
    setup: ({ element, button, panel }) => {
      panel('Keys').textContent =
        'Arrows follow the reporting lines. Home: top. +: expand or collapse. Enter: select.';
      button('Focus the CEO', () => element.focusItem('ceo'));
    },
  },
  'A04-F12': {
    expected:
      'A guided tour visits the chosen people one by one, centring each and announcing the note.',
    setup: ({ element, button, panel }) => {
      const steps = [
        { key: 'ceo', text: 'The CEO leads three divisions' },
        { key: 'cto', text: 'Engineering is the largest' },
        { key: 'eng2', text: 'This team has an open role' },
      ];
      watch(
        element,
        panel('Position'),
        () => JSON.stringify(element.tourPosition ?? 'not started'),
        ['war-tour-step'],
      );
      button('Start tour', () => element.startTour(steps));
      button('Previous', () => element.stepTour(-1));
      button('Next', () => element.stepTour(1));
      button('End', () => element.endTour());
    },
  },
  'A05-F03': {
    expected:
      'Double click a node or press F2 to edit its name in place; Enter saves, Escape cancels.',
    props: { inlineEdit: true },
    setup: ({ element, button, panel }) => {
      log(element, panel('Events'), ['war-change']);
      button('Edit Grace Hopper', () => element.startEdit('cto'));
    },
  },
  'A06-F04': {
    expected:
      'Selecting a person opens a details panel with their manager and reports.',
    props: {
      detailPanel: true,
      selectionMode: 'single',
      fields: ['dept'],
      height: 360,
    },
    setup: ({ element, button }) =>
      button('Select Linus Torvalds', () => element.select('eng1')),
  },
  'A06-F10': {
    expected:
      'A strip above the chart shows people, vacancies, levels and the widest span, and follows edits.',
    props: { summary: true },
    setup: ({ element, button, panel }) => {
      watch(element, panel('getSummary()'), () => element.getSummary(), [
        'war-change',
      ]);
      button('Add a hire', () =>
        element.add({ name: 'New hire', title: 'Developer' }, 'eng2'),
      );
    },
  },
  'A06-F11': {
    expected:
      'Managers with nobody named as successor are flagged; named successors appear on the card.',
    props: {
      successors: { ceo: ['cto'], cto: ['eng1'] },
      nodeHeight: 72,
    },
    setup: ({ element, panel }) =>
      void watch(element, panel('getSuccessionGaps()'), () =>
        element.getSuccessionGaps().join(', '),
      ),
  },
  'A02-F11': {
    expected:
      'The chart switches between rows and rings around the root; connectors become straight lines on rings.',
    props: { layoutMode: 'radial' },
    setup: ({ element, button }) => {
      button('Tree', () => (element.layoutMode = 'tree'));
      button('Radial', () => (element.layoutMode = 'radial'));
    },
  },
  'A02-F12': {
    expected:
      'The chart is split into overlapping pages for the chosen paper; Fit puts it on one page.',
    setup: ({ element, button, panel }) => {
      const out = panel('getPrintPages()');
      const show = (paper: string, fit = false) => {
        const pages = element.getPrintPages({ paper, fit });
        out.textContent = `${paper}${fit ? ' (fit)' : ''}: ${pages.length} page(s)`;
      };
      for (const paper of ['a4', 'a3', 'letter'])
        button(paper, () => show(paper));
      button('Fit to one page', () => show('a4', true));
    },
  },
  'A06-F12': {
    expected:
      'Each person has email and call links built from their record; running one fires a cancelable war-action event.',
    props: {
      detailPanel: true,
      actions: [
        { id: 'mail', label: 'Email', field: 'email' },
        { id: 'call', label: 'Call', field: 'phone', scheme: 'tel' },
      ],
      data: people.map((p) => ({
        ...p,
        email: `${p.id}@example.org`,
        phone: '+1 555 0100',
      })),
    },
    setup: ({ element, button, panel }) => {
      const out = panel('war-action');
      element.addEventListener('war-action', (event) => {
        event.preventDefault();
        out.textContent = JSON.stringify((event as CustomEvent).detail);
      });
      button('Email the CTO', () => element.runAction('cto', 'mail'));
      button('Call the CFO', () => element.runAction('cfo', 'call'));
    },
  },
  'A10-F12': {
    expected:
      'The helper sets data, toggles a branch and reads the node count without touching internal markup.',
    setup: ({ element, button, panel }) => {
      const out = panel('warOrgChartTestUtils');
      button('Toggle the CTO branch', async () => {
        const { warOrgChartTestUtils } = await import('@warlockcode/warui');
        const utils = warOrgChartTestUtils(element);
        await utils.interact({ type: 'toggle', key: 'cto' });
        out.textContent = JSON.stringify(utils.state());
      });
    },
  },
  'A08-F12': {
    expected:
      'The theme tokens the chart draws with are read as an object or a CSS block. The chart sets no inline script and needs no nonce.',
    setup: ({ element, button, panel }) => {
      const out = panel('exportChartTokens()');
      button(
        'As an object',
        () =>
          (out.textContent = JSON.stringify(
            element.exportChartTokens(),
            null,
            1,
          )),
      );
      button(
        'As CSS',
        () => (out.textContent = element.exportChartTokens('css')),
      );
    },
  },
  'A03-F11': {
    expected:
      'Each node carries action buttons. Activating one raises war-action with the node key and does not select the node; Enter and Space also work.',
    props: {
      nodeActions: true,
      selectionMode: 'single',
      actions: [{ id: 'mail', label: 'Email', field: 'email' }],
    },
    setup({ element, panel }) {
      const out = panel('Actions');
      out.textContent = 'No action yet';
      element.addEventListener('war-action', (event) => {
        const detail = (event as CustomEvent<{ key: string }>).detail;
        out.textContent = `Action on ${detail.key}; selected: ${element.selected.join(', ') || 'none'}`;
        event.preventDefault();
      });
    },
    code: "element.nodeActions = true;\nelement.actions = [{ id: 'mail', label: 'Email', field: 'email' }];\nelement.addEventListener('war-action', (e) => open(e.detail.key));",
  },
  'A05-F09': {
    expected:
      'The table view lists every node; editing a cell updates the chart, headers sort, and the filter narrows the rows while selection stays shared.',
    props: { tableView: true, selectionMode: 'single' },
    controls: [{ name: 'filter', label: 'Filter', type: 'text', default: '' }],
    from: (v) => ({ tableFilter: String(v.filter ?? '') }),
    setup({ element, button, panel }) {
      const out = panel('Table');
      const show = () => {
        out.textContent = element
          .getTableRows()
          .map((r) => String(r['name']))
          .join(', ');
      };
      button('Rename first row', () => {
        const first = element.getTableRows()[0];
        if (first) element.editCell(String(first['id']), 'name', 'Renamed');
        show();
      });
      button('Sort by name', () => {
        element.sortTable('name');
        show();
      });
      show();
    },
    code: "element.tableView = true;\nelement.editCell('dev', 'name', 'Linus');\nelement.sortTable('name');",
  },
  'A09-F12': {
    expected:
      'Vertical mode runs labels top to bottom and the line height grows for scripts with taller glyphs; switching back restores horizontal labels.',
    controls: [
      choice('mode', 'Writing mode', 'vertical-rl', [
        'horizontal-tb',
        'vertical-rl',
        'vertical-lr',
      ]),
      {
        name: 'lineHeight',
        label: 'Line height',
        type: 'number',
        default: 1.6,
      },
    ],
    from: (v) => ({
      writingMode: v.mode,
      lineHeight: Number(v.lineHeight) || 1.2,
      data: [
        { id: 'a', name: '東京本社の部長' },
        { id: 'b', name: '開発チーム', parent: 'a' },
      ],
    }),
    code: "element.writingMode = 'vertical-rl';\nelement.lineHeight = 1.6;",
  },
  'A10-F03': {
    expected:
      'The Angular accessor makes the chart a form control: the selected key is the value, inputs are plain property writes and nothing needs zones.',
    props: { selectionMode: 'single' },
    controls: [check('disabled', 'Disabled by the form', false)],
    setup({ element, panel, button, values }) {
      const out = panel('Form value');
      const accessor = warOrgChartAngularAccessor(
        element as unknown as WarOrgChart,
      );
      accessor.registerOnChange((value) => {
        out.textContent = `value: ${value ?? 'null'}`;
      });
      accessor.setDisabledState(values['disabled'] === true);
      button('writeValue("cto")', () => {
        accessor.writeValue('cto');
        out.textContent = `selected: ${element.selected.join(', ')}`;
      });
      button('writeValue(null)', () => accessor.writeValue(null));
      out.textContent = 'value: null';
    },
    code: "const accessor = warOrgChartAngularAccessor(chart);\naccessor.registerOnChange((key) => (model = key));\naccessor.writeValue('cto');",
  },
  'A10-F05': {
    expected:
      'The Blazor bridge reports the selected key through OnChange, accepts data as JSON and takes the host culture.',
    props: { selectionMode: 'single' },
    setup({ element, panel, button }) {
      const out = panel('Bridge');
      const bridge = warOrgChartBlazorBridge(
        element as unknown as WarOrgChart,
        (value) => {
          out.textContent = `OnChange: ${value || '(empty)'}`;
        },
      );
      button('setValue("cto")', () => bridge.setValue('cto'));
      button('setDataJson (valid)', () => {
        out.textContent = `accepted: ${bridge.setDataJson('[{"id":"a","name":"Ada"}]')}`;
      });
      button('setDataJson (invalid)', () => {
        out.textContent = `accepted: ${bridge.setDataJson('not json')}`;
      });
      button('setCulture("de-DE")', () => bridge.setCulture('de-DE'));
    },
    code: "const bridge = warOrgChartBlazorBridge(chart, (key) => dotNet.invokeMethodAsync('OnChange', key));\nbridge.setDataJson(json);",
  },
  'A10-F07': {
    expected:
      'The server markup is plain SVG built without a DOM; hydration compares it with the live chart and reports whether the node keys match.',
    controls: [check('changed', 'Change data after render', false)],
    setup({ element, panel, values }) {
      const out = panel('Hydration');
      const records = people;
      const markup = warOrgChartStaticMarkup(records, {});
      if (values['changed'] === true) element.data = records.slice(0, 2);
      out.textContent = `static markup: ${markup.length} characters; matches live chart: ${warOrgChartHydrationMatches(markup, element as unknown as WarOrgChart)}`;
    },
    code: 'const markup = warOrgChartStaticMarkup(records);\n// on the client:\nwarOrgChartHydrationMatches(markup, chart);',
  },
  'A11-F06': {
    expected:
      'A rare feature loads the first time it is requested; the state goes idle, loading, ready, and a failure falls back without breaking the chart.',
    controls: [check('fail', 'Make the load fail', false)],
    setup({ panel, button, values }) {
      const out = panel('Lazy feature');
      let loads = 0;
      const feature = warOrgChartLazyFeature(
        () =>
          values['fail'] === true
            ? Promise.reject(new Error('offline'))
            : Promise.resolve(++loads),
        { fallback: 0 },
      );
      feature.onState((state) => {
        out.textContent = `state: ${state}, loads: ${loads}`;
      });
      button('Use export', async () => {
        const result = await feature.load();
        out.textContent = `state: ${feature.state}, result: ${String(result)}, loads: ${loads}`;
      });
      out.textContent = `state: ${feature.state}`;
    },
    code: "const exportFeature = warOrgChartLazyFeature(() => import('./export.js'));\nawait exportFeature.load();",
  },
  'A10-F02': {
    expected:
      'The React wrapper takes data as a prop and exposes the element through ref; the same chart renders here.',
    props: { treeKeys: true },
  },
  'A10-F04': {
    expected:
      'The Vue wrapper binds data and options as props and re-renders when they change; the same chart renders here.',
    props: { treeKeys: true },
  },
};

export const orgExamples = chartExamples(
  {
    prefix: 'ORGC',
    tag: 'war-org-chart',
    name: 'WarOrgChart',
    load: () => import('@warlockcode/warui/components/org-chart/war-org-chart'),
    titles,
    base: { data: people, colorBy: 'dept', legend: 'bottom', height: 0 },
    next: { data: next },
    labelled: (words) => ({ data: words.map((name) => ({ id: name, name })) }),
    large: (count) => ({ data: big(count) }),
  },
  demos,
);
