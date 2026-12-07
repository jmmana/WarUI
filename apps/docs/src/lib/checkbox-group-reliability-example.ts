import {
  checkboxGroupArea,
  type CheckboxGroupDemo,
  type CheckboxGroupDemoContext,
} from './checkbox-group-demo.js';

type Setup = (context: CheckboxGroupDemoContext) => void | Promise<void>;
const demo = (
  title: string,
  description: string,
  api: string,
  setup: Setup,
): CheckboxGroupDemo => ({ title, description, api, setup });

const many = (length: number) =>
  Array.from({ length }, (_, index) => ({
    value: index,
    label: `Option ${index + 1}`,
  }));

const demos = [
  demo(
    'Rendering cost',
    'Property changes are batched; read the timing of the last render.',
    'renderStats',
    ({ group, button, say }) => {
      button('Change three properties', async () => {
        group.caption = 'Updated';
        group.legend = 'Preferences';
        group.size = 'large';
        await group.updateComplete;
        say(JSON.stringify(group.renderStats));
      });
    },
  ),
  demo(
    'Large data sets',
    'Ten thousand options are shown one page at a time.',
    'pageSize',
    ({ group }) => {
      group.defaultValue = [];
      group.options = many(10_000);
      group.pageSize = 10;
    },
  ),
  demo(
    'Incremental updates',
    'Rows are keyed by value; updates can be paused.',
    'paused',
    ({ group, button }) => {
      let next = 3;
      group.defaultValue = [];
      group.options = many(next);
      button('Add a row', () => {
        group.options = many(++next);
      });
      button('Pause or resume', () => {
        group.paused = !group.paused;
      });
    },
  ),
  demo(
    'Memory and cleanup',
    'Detaching releases timers and observers; re-attaching restores them.',
    'disconnectedCallback',
    ({ group, button, say }) => {
      button('Re-attach', () => {
        const parent = group.parentElement;
        const next = group.nextSibling;
        group.remove();
        parent?.insertBefore(group, next);
        say('Re-attached with the same selection');
      });
    },
  ),
  demo(
    'Many instances',
    'Instances share styles and render options when they become visible.',
    'lazy',
    ({ target }) => {
      for (let index = 1; index <= 50; index += 1) {
        const item = target.ownerDocument.createElement('war-checkbox-group');
        Object.assign(item, {
          lazy: true,
          label: `Panel ${index}`,
          options: ['On'],
        });
        target.append(item);
      }
    },
  ),
  demo(
    'Lazy features',
    'Optional features load on demand and fail safely.',
    'loadFeature()',
    ({ group, button, say }) => {
      button('Load export', async () => {
        const run = await group.loadFeature(
          'Export',
          async () => () => JSON.stringify(group.snapshot()),
        );
        say(run?.() ?? '');
      });
      button('Simulate a failure', async () => {
        await group.loadFeature('Preview', () =>
          Promise.reject(new Error('offline')),
        );
      });
    },
  ),
  demo(
    'Error recovery',
    'A failing renderer is contained and can be retried.',
    'retry(), war-checkbox-group-error',
    ({ group, button }) => {
      let broken = false;
      button('Break the renderer', () => {
        broken = true;
        group.renderOption = () => {
          if (broken) throw new Error('demo');
          return 'Recovered';
        };
      });
      button('Fix it, then press Retry', () => {
        broken = false;
      });
    },
  ),
  demo(
    'Empty, loading and invalid data',
    'Each state says what to do next and never throws.',
    'loading, invalidOptionCount',
    ({ group, button }) => {
      button('No data', () => void (group.options = []));
      button('Loading', () => void (group.loading = !group.loading));
      button('Invalid data', () => {
        group.options = [null, { label: 'Missing value' }, 'Valid', 'Valid'];
      });
    },
  ),
  demo(
    'Container responsiveness',
    'A narrow container collapses to one column.',
    'data-width',
    ({ group, button }) => {
      group.columns = 3;
      button('Narrow', () => void (group.style.inlineSize = '16rem'));
      button('Wide', () => void (group.style.inlineSize = '100%'));
    },
  ),
  demo(
    'Test hooks',
    'Opt in to stable identifiers, a snapshot and an event log.',
    'testHooks, snapshot(), eventLog',
    ({ group, button, say }) => {
      group.testHooks = true;
      button('Show snapshot', () =>
        say(`${JSON.stringify(group.snapshot())} ${group.eventLog.join(', ')}`),
      );
    },
  ),
  demo(
    'Deterministic output',
    'A fixed clock and locale give repeatable relative dates.',
    'clock, WarUITestMode',
    ({ group }) => {
      group.lang = 'en';
      group.clock = () => Date.UTC(2030, 0, 1);
      group.dateFormat = 'relative';
      group.options = [
        { value: 'a', label: 'Renewal', date: '2030-01-04T00:00:00Z' },
      ];
    },
  ),
  demo(
    'Local diagnostics',
    'An optional panel shows timings and events; nothing leaves the page.',
    'diagnostics',
    ({ group, button }) => {
      group.diagnostics = true;
      button('Select all', () => group.selectAll());
    },
  ),
];

export const checkboxGroupReliabilityExample = checkboxGroupArea('A09', demos);
