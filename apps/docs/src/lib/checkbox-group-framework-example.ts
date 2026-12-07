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
  sources?: CheckboxGroupDemo['sources'],
): CheckboxGroupDemo => ({ title, description, api, setup, sources });

const demos = [
  demo(
    'Plain JavaScript',
    'Data can come from a property or a JSON script child.',
    'script[type="application/json"]',
    ({ target }) => {
      const doc = target.ownerDocument;
      const second = doc.createElement('war-checkbox-group');
      second.setAttribute('label', 'From markup');
      const data = doc.createElement('script');
      data.type = 'application/json';
      data.textContent = '["Alpha","Beta"]';
      second.append(data);
      target.append(second);
    },
    {
      html: '<war-checkbox-group label="Topics"><script type="application/json">["Alpha","Beta"]</script></war-checkbox-group>',
    },
  ),
  demo(
    'React',
    'Controlled value with an event prop.',
    'value, onCheckboxGroupInput',
    async ({ group, say }) => {
      group.value = ['email'];
      group.addEventListener('war-checkbox-group-input', (event) => {
        group.value = (event as CustomEvent).detail.value;
        say(`state: ${JSON.stringify(group.value)}`);
      });
    },
    {
      react:
        '<WarCheckboxGroup options={options} value={value} onCheckboxGroupInput={(event) => setValue(event.detail.value)} />',
    },
  ),
  demo(
    'Angular',
    'Standalone wrapper with inputs; listen to the selection event.',
    'war-checkbox-group-angular',
    ({ group, say }) => {
      group.addEventListener('war-checkbox-group-change', (event) =>
        say(`output: ${JSON.stringify((event as CustomEvent).detail.added)}`),
      );
    },
    {
      angular:
        '<war-checkbox-group-angular [options]="options" [value]="value()" (war-checkbox-group-input)="value.set($any($event).detail.value)" />',
    },
  ),
  demo(
    'Vue',
    'Bind value and update it from the input event without loops.',
    ':value, @checkbox-group-input',
    async ({ group, say }) => {
      const { bindCheckboxGroup } = await import('@warlockcode/warui');
      let model: readonly unknown[] = ['security'];
      bindCheckboxGroup(group, {
        get: () => model,
        set: (next) => {
          model = next;
          say(`model: ${JSON.stringify(model)}`);
        },
      });
    },
    {
      vue: '<WarCheckboxGroup :options="options" :value="value" @war-checkbox-group-input="value = $event.detail.value" />',
    },
  ),
  demo(
    'Blazor',
    'Pass options and values as JSON elements.',
    'Options, Value',
    ({ group }) => {
      group.options = JSON.parse(
        '[{"value":1,"label":"First"},{"value":2,"label":"Second"}]',
      ) as unknown[];
      group.defaultValue = [2];
    },
    {
      blazor:
        '<WarCheckboxGroup Label="Topics" Options="@JsonSerializer.SerializeToElement(options)" Value="@JsonSerializer.SerializeToElement(selected)" />',
    },
  ),
  demo(
    'Forms and stores',
    'Bind to any store; external updates and user input agree.',
    'bindCheckboxGroup()',
    async ({ group, button, say }) => {
      const { bindCheckboxGroup } = await import('@warlockcode/warui');
      let value: readonly unknown[] = [];
      let notify = (): void => {};
      bindCheckboxGroup(group, {
        get: () => value,
        set: (next) => {
          value = next;
          say(`store: ${JSON.stringify(value)}`);
        },
        subscribe: (listener) => {
          notify = listener;
          return () => {};
        },
      });
      button('Update from the store', () => {
        value = ['research'];
        notify();
      });
    },
  ),
  demo(
    'Server rendering',
    'Generate an escaped static first view for the server.',
    'renderCheckboxGroupStatic()',
    async ({ say }) => {
      const { renderCheckboxGroupStatic } = await import('@warlockcode/warui');
      say(
        renderCheckboxGroupStatic(
          'Topics',
          [{ value: 'a', label: 'Alpha' }],
          ['a'],
        ),
      );
    },
  ),
  demo(
    'Typed events',
    'Typed listeners return their own cleanup.',
    'onCheckboxGroup(), WarCheckboxGroupEventMap',
    async ({ group, say }) => {
      const { onCheckboxGroup } = await import('@warlockcode/warui');
      onCheckboxGroup(group, 'war-checkbox-group-change', ({ detail }) =>
        say(`added ${detail.added.length}, removed ${detail.removed.length}`),
      );
    },
  ),
  demo(
    'Data adapters',
    'Map a legacy response shape with a reusable adapter.',
    'adapter',
    async ({ group }) => {
      const { createCheckboxGroupAdapter } = await import('@warlockcode/warui');
      group.adapter = createCheckboxGroupAdapter(
        (row: { id: number; title: string }) => ({
          value: row.id,
          label: row.title,
        }),
      );
      group.defaultValue = [];
      group.options = [
        { id: 1, title: 'Invoices' },
        { id: 2, title: 'Receipts' },
      ];
    },
  ),
  demo(
    'Micro-frontends',
    'Register a prefixed copy so two apps share one page.',
    'registerCheckboxGroupAs()',
    async ({ target, say }) => {
      const { registerCheckboxGroupAs } = await import('@warlockcode/warui');
      const tag = registerCheckboxGroupAs('team-a');
      const copy = target.ownerDocument.createElement(tag);
      Object.assign(copy, { label: 'Team A', options: ['One', 'Two'] });
      target.append(copy);
      say(`Registered ${tag}`);
    },
  ),
  demo(
    'Lazy loading',
    'Import only the checkbox group module when it is needed.',
    '@warlockcode/warui/components/checkbox-group/war-checkbox-group',
    ({ say }) =>
      say(
        "await import('@warlockcode/warui/components/checkbox-group/war-checkbox-group')",
      ),
  ),
  demo(
    'Testing driver',
    'Drive the group by label, without internal selectors.',
    'createCheckboxGroupDriver()',
    async ({ group, button, say }) => {
      const { createCheckboxGroupDriver } = await import('@warlockcode/warui');
      const driver = createCheckboxGroupDriver(group);
      button('Toggle "Security alerts"', async () => {
        await driver.toggle('Security alerts');
        say(`driver: ${JSON.stringify(driver.values())}`);
      });
    },
  ),
];

export const checkboxGroupFrameworkExample = checkboxGroupArea('A08', demos);
