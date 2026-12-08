import {
  fabTesting,
  registerWarFab,
  renderStaticWarFab,
  type WarFab,
} from '@warlockcode/warui';
import { check } from './element-example.js';
import { DIAL, type FabDemo, type FabFeature } from './fab-feature-example.js';

/** Shows the framework code next to the state of the live element it drives. */
function integration(demo: FabDemo, code: string): WarFab {
  demo.frame.append(
    demo.node('pre', code, { style: 'inline-size:100%;overflow:auto' }),
  );
  const fab = demo.mount({}, { actions: DIAL });
  demo.watch(fab, 'war-open-change', 'war-action');
  demo.button('Set open from the host', () => fab.toggle());
  return fab;
}

const framework = (
  name: string,
  description: string,
  code: string,
): FabFeature => ({
  title: `${name} integration`,
  description,
  expected: `The live element behaves as the ${name} code binds it: host state opens the dial and choosing an action emits events.`,
  source: {},
  code: `fab.actions = ${JSON.stringify(DIAL)};`,
  render(demo) {
    integration(demo, code);
  },
});

export const FAB_A08: Record<string, FabFeature> = {
  F01: {
    title: 'Plain JavaScript usage',
    description:
      'A standard custom element: attributes, properties, events and methods, several per page, surviving cloning and moving.',
    expected: 'Add, clone and move buttons; each keeps working.',
    source: {},
    code: "fab.addEventListener('war-click', () => compose());",
    render(demo) {
      const first = demo.mount();
      demo.watch(first, 'war-click');
      demo.button('Clone', () => {
        const copy = first.cloneNode(true) as WarFab;
        demo.frame.append(copy);
        demo.watch(copy, 'war-click');
      });
      demo.button('Move to start', () => demo.frame.prepend(first));
    },
  },
  F02: framework(
    'React',
    'The generated WarFab React component takes props, a ref to the element and event callbacks, with types.',
    'import { WarFab } from \'@warlockcode/warui-react\';\n\nconst ref = useRef(null);\n<WarFab ref={ref} label="Compose" icon="+" controlled open={open}\n  actions={actions}\n  onOpenChange={(e) => setOpen(e.detail.open)}\n  onAction={(e) => run(e.detail.id)} />',
  ),
  F03: framework(
    'Angular',
    'The generated standalone Angular component exposes inputs and outputs and works with and without zones.',
    'import { WarFabAngularComponent } from \'@warlockcode/warui-angular\';\n\n<war-fab-angular label="Compose" icon="+" [open]="open()" [actions]="actions"\n  (openChange)="open.set($event.detail.open)"\n  (action)="run($event.detail.id)"></war-fab-angular>',
  ),
  F04: framework(
    'Vue',
    'The generated Vue component takes props and emits events, usable from both component styles.',
    'import { WarFab } from \'@warlockcode/warui-vue\';\n\n<WarFab label="Compose" icon="+" :open="open" :actions="actions"\n  @open-change="open = $event.detail.open"\n  @action="run($event.detail.id)" />',
  ),
  F05: framework(
    'Blazor',
    'The generated Blazor component passes parameters and raises EventCallbacks without manual interop.',
    '<WarFab Label="Compose" Icon="+" Open="@open" Actions="@actions"\n        OnOpenChange="@(e => open = e.Open)"\n        OnAction="@Run" />',
  ),
  F06: {
    title: 'Forms and state integration',
    description:
      'A recipe for forms and stores: the FAB follows the dirty state, submits the form through actionHandler and external resets never fight the typing.',
    expected: 'Type to enable Save, press it to submit, or reset from outside.',
    source: { label: 'Save', 'soft-disabled': true },
    code: 'form.oninput = () => (fab.softDisabled = false);\nfab.actionHandler = () => form.requestSubmit();',
    render(demo) {
      const form = demo.node('form');
      const input = demo.node('input', '', {
        'aria-label': 'Title',
        name: 'title',
      });
      form.append(input);
      demo.frame.append(form);
      const fab = demo.mount(
        { label: 'Save', icon: '✓', 'soft-disabled': true },
        { actionHandler: () => form.requestSubmit() },
      );
      const sync = () => (fab.softDisabled = input.value === '');
      form.addEventListener('input', sync);
      form.addEventListener('reset', () => queueMicrotask(sync));
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        demo.log(`submitted: ${input.value}`);
        form.reset();
      });
      demo.button('Reset from outside', () => form.reset());
    },
  },
  F07: {
    title: 'Server-side rendering and hydration',
    description:
      'renderStaticWarFab produces server markup with a native control that works before scripts load and is hidden once the element upgrades. The output is the same in every locale.',
    expected: 'Insert the server markup: it upgrades in place into the FAB.',
    source: {},
    code: "const html = renderStaticWarFab({ label: 'Compose', href: '/compose' });",
    render(demo) {
      const html = renderStaticWarFab({ label: 'Compose', href: '#compose' });
      demo.log(html);
      const insert = () => {
        const holder = demo.node('div');
        holder.innerHTML = html;
        demo.frame.append(holder);
      };
      insert();
      demo.button('Insert again', insert);
    },
  },
  F08: {
    title: 'Typed API and events',
    description:
      'Properties, event details, methods, parts and tokens ship with TypeScript types (WarFabState, WarFabActionDetail and more), checked in CI.',
    expected: 'Choose an action: the typed detail and state are logged.',
    source: {},
    code: "fab.addEventListener('war-action', (e) => {\n  const { id } = (e as CustomEvent<WarFabActionDetail>).detail;\n});",
    render(demo) {
      const fab = demo.mount({}, { actions: DIAL });
      fab.addEventListener('war-action', (event) => {
        const { id, label } = (
          event as CustomEvent<{ id: string; label: string }>
        ).detail;
        demo.log(`${id} (${label}) state=${JSON.stringify(fab.getState())}`);
      });
    },
  },
  F09: {
    title: 'Data adapters',
    description:
      'adapter turns your own records into actions, so existing data needs no reshaping. A record that makes the adapter throw is skipped and reported.',
    expected:
      'The dial shows rows from a server-like shape; the broken row is reported, not shown.',
    source: {},
    code: 'fab.adapter = (row) => ({ id: row.code, label: row.title });\nfab.actions = rows;',
    render(demo) {
      const rows = [
        { code: 'inv', title: 'Invoice' },
        null,
        { code: 'ord', title: 'Order' },
      ] as unknown as object[];
      const fab = demo.mount(
        { open: true },
        {
          adapter: (row) => {
            const { code, title } = row as { code: string; title: string };
            return { id: code, label: title };
          },
        },
      );
      demo.watch(fab, 'war-action');
      fab.addEventListener('war-error', () =>
        demo.log('war-error: adapter skipped a row'),
      );
      fab.actions = rows;
    },
  },
  F10: {
    title: 'Portals and micro-frontends',
    description:
      'registerWarFab(prefix) registers an independent copy under another tag, and the element works inside shadow roots and cleans up when removed.',
    expected:
      'A second tag appears inside its own shadow root and behaves the same.',
    source: {},
    code: "registerWarFab('shop'); // <shop-fab>",
    render(demo) {
      const tag = registerWarFab('docs-shop');
      const host = demo.node('div');
      demo.frame.append(host);
      const root = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
      const fab = demo.node(tag as 'div', '', {
        label: 'Shop action',
        icon: '★',
      });
      root.append(fab);
      demo.mount();
      demo.watch(fab, 'war-click');
      demo.button('Unmount micro-app', () => {
        host.remove();
        demo.log(`${tag} removed`);
      });
    },
  },
  F11: {
    title: 'Lazy loading and bundlers',
    description:
      'The FAB has its own side-effect module (@warlockcode/warui/components/fab/war-fab), so bundlers can load only it, on demand.',
    expected:
      'Press Load: the tag already in the page upgrades when its module is available.',
    source: {},
    code: "await import('@warlockcode/warui/components/fab/war-fab');",
    render(demo) {
      const fab = demo.mount();
      demo.button('Load', () => {
        void import('@warlockcode/warui').then(() => {
          demo.log(`upgraded: ${fab.matches(':defined')}`);
        });
      });
    },
  },
  F12: {
    title: 'Testing utilities per framework',
    description:
      'fabTesting works on the element reference that React, Angular, Vue or Blazor tests already have, without touching internal markup.',
    expected: 'Run the scripted interaction and read the result.',
    controls: [check('menu', 'Menu mode')],
    source: {},
    code: "// React Testing Library\nconst user = fabTesting(container.querySelector('war-fab'));\nawait user.choose('mail');",
    render(demo, values) {
      const fab = demo.mount({ menu: values.menu === true }, { actions: DIAL });
      demo.watch(fab, 'war-action');
      demo.button('Run test script', () => {
        const user = fabTesting(fab);
        void user
          .open()
          .then(() => demo.log(`ids: ${user.actionIds().join(', ')}`))
          .then(() => user.choose('mail'))
          .then((ok) => demo.log(`chose mail: ${ok}`));
      });
    },
  },
};
