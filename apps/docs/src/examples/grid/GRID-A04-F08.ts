import {
  createCapabilityPlan,
  type CapabilityPlan,
  type SourceCapabilities,
  type UnsupportedOperationPolicy,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const plan = createCapabilityPlan({
  capabilities: { sort: true, filter: { text: { operators: ['contains', 'eq'] } }, group: false },
  unsupportedOperationPolicy: 'disable',
  onPlanResolved: ({ plan }) => renderPlan(plan),
});
await plan.ready();
plan.getOperation('sort'); // 'server' | 'client' | 'disabled'
plan.assertOperation('group'); // throws under the 'error' policy`;

const shown = [
  'sort',
  'quickSearch',
  'filter.text.contains',
  'filter.text.eq',
  'filter.date.between',
  'group',
  'aggregate.sum',
  'pivot',
  'distinct',
];

export default {
  featureId: 'GRID-A04-F08',
  title: 'Capability negotiation: server vs client operations',
  description:
    'The data source declares what it performs on the server. The grid resolves each operation to server, client or disabled.',
  expectedBehavior:
    'Unchecking sort disables the column header under the disable policy. Under clientOnLoaded the header sorts only the loaded rows and a text indicator says so. Under error, clicking the header reports an error. The plan table updates live.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'capabilities',
      description: 'Operations the source performs on the server.',
    },
    {
      kind: 'Option',
      name: 'unsupportedOperationPolicy',
      description: "'disable', 'clientOnLoaded' or 'error'.",
    },
    {
      kind: 'Method',
      name: 'getPlan',
      description: 'Resolves every operation to server, client or disabled.',
    },
    {
      kind: 'Callback',
      name: 'onPlanResolved',
      description: 'Fires when the plan is re-resolved.',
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
    const doc = target.ownerDocument;
    const state = {
      sort: true,
      contains: true,
      eq: true,
      group: false,
    };
    const caps = (): SourceCapabilities => {
      const operators: ('contains' | 'eq')[] = [];
      if (state.contains) operators.push('contains');
      if (state.eq) operators.push('eq');
      return {
        sort: state.sort,
        group: state.group,
        filter: operators.length ? { text: { operators } } : {},
      };
    };
    const boxes: [keyof typeof state, string][] = [
      ['sort', 'sort'],
      ['contains', 'filter.text.contains'],
      ['eq', 'filter.text.eq'],
      ['group', 'group'],
    ];
    const controls = doc.createElement('div');
    for (const [key, label] of boxes) {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = state[key];
      input.addEventListener('change', () => {
        state[key] = input.checked;
        plan.setCapabilities(caps());
      });
      const wrap = doc.createElement('label');
      wrap.append(input, ` ${label}`);
      controls.append(wrap, ' ');
    }
    const policy = doc.createElement('select');
    policy.add(new Option('disable', 'disable'));
    policy.add(new Option('client on loaded rows', 'clientOnLoaded'));
    policy.add(new Option('error', 'error'));
    const policyLabel = doc.createElement('label');
    policyLabel.append('Unsupported operation policy ', policy);
    const asyncBox = doc.createElement('input');
    asyncBox.type = 'checkbox';
    const asyncLabel = doc.createElement('label');
    asyncLabel.append(asyncBox, ' Async capability discovery');
    const discovery = doc.createElement('p');
    discovery.setAttribute('role', 'status');
    discovery.setAttribute('aria-label', 'Discovery status');
    const scope = doc.createElement('p');
    scope.setAttribute('role', 'status');
    scope.setAttribute('aria-label', 'Result scope');
    const alert = doc.createElement('p');
    alert.setAttribute('role', 'alert');
    const notices = doc.createElement('p');
    notices.setAttribute('role', 'status');
    notices.setAttribute('aria-label', 'Notices');

    const all = Array.from({ length: 30 }, (_, i) => ({
      name: `Product ${(i * 7) % 30}`,
    }));
    const loaded = all.slice(0, 10);
    let rows = [...loaded];
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Products');
    const head = doc.createElement('div');
    head.setAttribute('role', 'row');
    const header = doc.createElement('span');
    header.setAttribute('role', 'columnheader');
    const sortButton = doc.createElement('button');
    sortButton.type = 'button';
    sortButton.textContent = 'Sort by name';
    const reason = doc.createElement('span');
    reason.id = 'cap-reason';
    reason.hidden = true;
    header.append(sortButton, reason);
    head.append(header);
    const body = doc.createElement('div');
    grid.append(head, body);
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Capability plan');
    const tbody = doc.createElement('tbody');
    table.append(tbody);

    let plan: CapabilityPlan;
    const paint = () => {
      body.replaceChildren(
        ...rows.map((r) => {
          const row = doc.createElement('div');
          row.setAttribute('role', 'row');
          const cell = doc.createElement('span');
          cell.setAttribute('role', 'gridcell');
          cell.textContent = r.name;
          row.append(cell);
          return row;
        }),
      );
      const mode = plan.getPlan();
      const sortRes = plan.getOperation('sort');
      const off = sortRes === 'disabled' && mode.policy === 'disable';
      if (off) {
        sortButton.setAttribute('aria-disabled', 'true');
        sortButton.setAttribute('aria-describedby', 'cap-reason');
        reason.textContent = plan.getTooltip('sort') ?? '';
        sortButton.title = reason.textContent;
      } else {
        sortButton.removeAttribute('aria-disabled');
        sortButton.removeAttribute('aria-describedby');
        sortButton.removeAttribute('title');
        reason.textContent = '';
      }
      scope.textContent = plan.getIndicator(['sort']) ?? '';
      tbody.replaceChildren(
        ...shown.map((op) => {
          const tr = doc.createElement('tr');
          for (const text of [op, plan.getOperation(op)]) {
            const td = doc.createElement('td');
            td.textContent = text;
            tr.append(td);
          }
          return tr;
        }),
      );
    };
    const build = () => {
      plan?.dispose();
      discovery.textContent = '';
      plan = createCapabilityPlan({
        capabilities: caps(),
        unsupportedOperationPolicy: policy.value as UnsupportedOperationPolicy,
        onPlanResolved: () => paint(),
        onNotice: (m) => {
          notices.textContent = m;
        },
        ...(asyncBox.checked && {
          discoveryTimeoutMs: 1000,
          discover: () =>
            new Promise<SourceCapabilities>((resolve) =>
              setTimeout(() => resolve(caps()), 100),
            ),
        }),
      });
      if (asyncBox.checked) {
        discovery.textContent = 'Discovering capabilities';
        const current = plan;
        void current.ready().then((r) => {
          if (current === plan) discovery.textContent = `Capabilities ${r}`;
        });
      }
      paint();
    };
    sortButton.addEventListener('click', () => {
      alert.textContent = '';
      if (sortButton.getAttribute('aria-disabled') === 'true') return;
      try {
        plan.assertOperation('sort');
      } catch (error) {
        alert.textContent = (error as Error).message;
        return;
      }
      const pool = plan.getOperation('sort') === 'server' ? all : loaded;
      rows = [...pool]
        .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
        .slice(0, 10);
      paint();
    });
    policy.addEventListener('change', () =>
      plan.setPolicy(policy.value as UnsupportedOperationPolicy),
    );
    asyncBox.addEventListener('change', build);
    target.append(
      controls,
      policyLabel,
      asyncLabel,
      discovery,
      alert,
      notices,
      grid,
      scope,
      table,
    );
    build();
  },
} satisfies Example;
