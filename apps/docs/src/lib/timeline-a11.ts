import {
  check,
  choice,
  releases,
  report,
  timeline,
  titles,
  watch,
} from './timeline-example.js';

const many = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: `m${i}`,
    title: `Entry ${i + 1}`,
    start: Date.UTC(2026, 0, 1) + i * 3_600_000,
  }));

export const f01 = timeline({
  id: 'TIMEL-A11-F01',
  title: 'Rendering cost and frame budget',
  expected: 'diagnostics() reports render time; over budget fires an event.',
  controls: [
    choice('count', 'Events', '200', ['20', '200', '1000']),
    choice('budget', 'Budget ms', '1', ['1', '1000']),
  ],
  setup(c) {
    report(c, 'war-over-budget');
    c.element.renderBudget = Number(c.values.budget);
    c.element.events = many(Number(c.values.count));
    c.element.height = 200;
    watch(c, 'diagnostics()', () => {
      const d = c.element.diagnostics();
      return `render ${d.lastRenderMs} ms, ${d.domItems} items in DOM`;
    });
  },
});

export const f02 = timeline({
  id: 'TIMEL-A11-F02',
  title: 'Large data sets',
  expected: 'Windowing keeps few nodes; maxItems samples the data.',
  props: { events: many(5000), height: 240, variant: 'compact' },
  controls: [
    check('windowing', 'Windowing', true),
    choice('max', 'Max items', '0', ['0', '100']),
  ],
  from: (v) => ({
    windowing: v.windowing,
    maxItems: Number(v.max),
    sampling: 'even',
  }),
  setup: (c) =>
    void watch(
      c,
      'DOM',
      () =>
        `${c.element.diagnostics().domItems} nodes for ${c.element.items.length} events`,
    ),
});

export const f03 = timeline({
  id: 'TIMEL-A11-F03',
  title: 'Incremental updates and animation',
  expected: 'Only the changed row is new; the others keep their nodes.',
  props: { animation: true },
  setup(c) {
    const out = c.panel('Nodes');
    c.button('Update beta', () => {
      const before = c.element.shadowRoot!.querySelector('[data-id="plan"]');
      c.element.updateEvent('beta', { title: 'Beta (updated)' });
      void c.element.updateComplete.then(() => {
        out.textContent = `plan node kept: ${before === c.element.shadowRoot!.querySelector('[data-id="plan"]')}`;
      });
    });
  },
});

export const f04 = timeline({
  id: 'TIMEL-A11-F04',
  title: 'Memory and cleanup',
  expected: 'destroy() removes the element and stops its timers.',
  setup(c) {
    c.element.reminders = [{ id: 'launch' }];
    c.button('destroy()', () => c.element.destroy());
    const out = c.panel('State');
    c.button('Check', () => {
      out.textContent = `connected ${c.element.isConnected}`;
    });
  },
});

export const f05 = timeline({
  id: 'TIMEL-A11-F05',
  title: 'Many instances on one page',
  expected: 'Instances share one set of stylesheets.',
  props: { variant: 'minimal' },
  controls: [choice('count', 'Instances', '4', ['2', '4', '8'])],
  setup({ element, add, values, panel }) {
    for (let i = 1; i < Number(values.count); i++)
      add({ variant: 'minimal', events: releases.slice(0, 2) });
    void element.updateComplete.then(() => {
      panel('Sheets').textContent =
        `${element.shadowRoot!.adoptedStyleSheets.length} sheets shared by ${String(values.count)} instances`;
    });
  },
});

export const f06 = timeline({
  id: 'TIMEL-A11-F06',
  title: 'Lazy loading of features',
  expected: 'Heavy parts such as links and minimap render only when asked.',
  controls: [
    check('overview', 'Overview', false),
    check('links', 'Links', false),
  ],
  from: (v) => ({
    overview: v.overview,
    links: v.links ? [{ from: 'plan', to: 'build' }] : undefined,
  }),
  setup: (c) =>
    void watch(
      c,
      'DOM',
      () =>
        `overview nodes ${c.element.shadowRoot!.querySelectorAll('[part="overview"]').length}, link layers ${c.element.shadowRoot!.querySelectorAll('[part="links"]').length}`,
    ),
});

export const f07 = timeline({
  id: 'TIMEL-A11-F07',
  title: 'Error boundaries and recovery',
  expected: 'A failing adapter shows an error; fix it and retry.',
  setup(c) {
    let broken = true;
    c.element.adapter = {
      toModel: (row) => {
        if (broken) throw new Error('bad payload');
        return row as { title: string };
      },
    };
    c.button('Fix and retry', () => {
      broken = false;
      c.element.retry();
    });
    report(c, 'war-retry');
  },
});

export const f08 = timeline({
  id: 'TIMEL-A11-F08',
  title: 'Empty, loading and invalid data states',
  expected: 'Each state has its own view.',
  controls: [
    choice('state', 'State', 'invalid', [
      'empty',
      'loading',
      'invalid',
      'error',
    ]),
  ],
  from: (v) => ({
    loading: v.state === 'loading',
    error: v.state === 'error' ? 'Server unreachable' : '',
    events: v.state === 'invalid' ? [{ title: 'No date' }] : [],
  }),
  setup: (c) =>
    void watch(
      c,
      'State',
      () =>
        `data-state=${c.element.dataset['state']}, issues ${c.element.issues.length}`,
    ),
});

export const f09 = timeline({
  id: 'TIMEL-A11-F09',
  title: 'Resize and container responsiveness',
  expected: 'The layout reacts to its box, not to the window.',
  controls: [choice('width', 'Box', '300px', ['300px', '600px'])],
  setup(c) {
    c.element.style.inlineSize = String(c.values.width);
    const update = watch(
      c,
      'Layout',
      () => `narrow: ${c.element.hasAttribute('data-narrow')}`,
    );
    setTimeout(update, 200);
  },
});

export const f10 = timeline({
  id: 'TIMEL-A11-F10',
  title: 'Test hooks and stable selectors',
  expected: 'data-testid, getState() and eventLog are stable.',
  setup(c) {
    c.button('select()', () => c.element.select('beta'));
    watch(
      c,
      'Hooks',
      () =>
        `${c.element.shadowRoot!.querySelectorAll('[data-testid="timeline-event"]').length} test ids; ${JSON.stringify(c.element.getState())}`,
    );
  },
});

export const f11 = timeline({
  id: 'TIMEL-A11-F11',
  title: 'Deterministic output and fake time',
  expected: 'A fixed clock and locale give the same text every run.',
  props: { relative: true, locale: 'en', timeZone: 'UTC' },
  controls: [
    choice('today', 'Clock', '2026-03-15', ['2026-01-01', '2026-03-15']),
  ],
  from: (v) => ({
    clock: () => new Date(`${String(v.today)}T12:00:00Z`),
  }),
});

export const f12 = timeline({
  id: 'TIMEL-A11-F12',
  title: 'Visual regression and diagnostics',
  expected: 'Reference states render the same markup; diagnostics list issues.',
  controls: [
    choice('reference', 'Reference state', 'default', [
      'default',
      'selected',
      'broken data',
    ]),
  ],
  from: (v) => ({
    value: v.reference === 'selected' ? 'beta' : '',
    events:
      v.reference === 'broken data'
        ? [...releases, { title: 'No date' }]
        : releases,
  }),
  setup: (c) =>
    void watch(
      c,
      'diagnostics()',
      () =>
        `${JSON.stringify(c.element.diagnostics().issues)} ${titles(c.element)}`,
    ),
});
