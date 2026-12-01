import type { Example } from '../../lib/examples';
import { createDemoHost } from '../../lib/demo-host';

const pending =
  '// Not available yet: wrapper props are generated from the Custom Elements Manifest once the command palette element exposes this API.';

const html = [
  "import { MountController, KeyboardShortcutController } from '@warlockcode/warui';",
  '',
  'const mount = new MountController(host, {',
  "  mode: 'lazy',",
  '  keepMounted: false,',
  '  container: () => document.body,',
  '  create: () => buildPaletteElement(),',
  '});',
  "const shortcuts = new KeyboardShortcutController(host, { 'Mod+K': () => mount.show() });",
  'mount.addCleanup(() => shortcuts.destroy());',
  '',
  'mount.show();    // creates the DOM on first open',
  'mount.hide();    // removes it, or hides + inerts it with keepMounted',
  'mount.destroy(); // zero nodes, no listeners',
].join('\n');

let current: { destroy(): void } | undefined;

const example: Example = {
  featureId: 'COMM-A01-F23',
  title: 'Lazy Mounting, Keep-Mounted and Destroy',
  description:
    'Create the palette DOM on first open, keep it mounted when closed, or render it eagerly. destroy() removes all DOM and listeners.',
  expectedBehavior:
    'The counter shows nodes created on first open (lazy) or on load (eager). Closing removes them unless keepMounted is on. destroy() leaves zero palette nodes and no listeners.',
  status: 'experimental',
  api: [
    {
      kind: 'option',
      name: 'mount',
      type: "'lazy' | 'eager'",
      description: 'When the palette DOM is created.',
    },
    {
      kind: 'option',
      name: 'keepMounted',
      type: 'boolean',
      description: 'Keep the closed palette in the DOM, hidden and inert.',
    },
    {
      kind: 'method',
      name: 'destroy()',
      description:
        'Removes all DOM, runs cleanups and makes the controller inert.',
    },
    {
      kind: 'option',
      name: 'container',
      type: '() => HTMLElement',
      description: 'Portal target. Falls back to document.body.',
    },
  ],
  controls: [
    {
      name: 'mode',
      label: 'Mount mode',
      type: 'select',
      default: 'lazy',
      options: [
        { value: 'lazy', label: 'lazy' },
        { value: 'eager', label: 'eager' },
      ],
    },
    {
      name: 'keepMounted',
      label: 'keepMounted',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'container',
      label: 'Portal container',
      type: 'select',
      default: 'body',
      options: [
        { value: 'body', label: 'body' },
        { value: 'custom', label: 'custom' },
      ],
    },
  ],
  sources: {
    html,
    react: pending,
    angular: pending,
    vue: pending,
    blazor: pending,
  },
  async render(target, values) {
    current?.destroy();
    const { KeyboardShortcutController, MountController } = await import(
      '@warlockcode/warui'
    );
    const host = await createDemoHost();
    const custom = document.createElement('div');
    custom.setAttribute('data-container', 'custom');
    const status = document.createElement('output');

    const mount = new MountController(host, {
      mode: values.mode === 'eager' ? 'eager' : 'lazy',
      keepMounted: values.keepMounted === true,
      container: () => (values.container === 'custom' ? custom : document.body),
      create: () => {
        const root = document.createElement('div');
        root.setAttribute('role', 'dialog');
        root.setAttribute('aria-label', 'Command palette');
        const input = document.createElement('input');
        input.type = 'search';
        input.setAttribute('aria-label', 'Search commands');
        const close = document.createElement('button');
        close.type = 'button';
        close.textContent = 'Close';
        close.addEventListener('click', () => {
          mount.hide();
          report();
        });
        root.append(input, close);
        return root;
      },
    });
    const shortcuts = new KeyboardShortcutController(
      host,
      {
        'Mod+K': () => {
          open();
        },
      },
      { platform: navigator.platform },
    );
    mount.addCleanup(() => shortcuts.destroy());

    function report(): void {
      const root = mount.root;
      const nodes = root ? 1 + root.querySelectorAll('*').length : 0;
      const state = mount.isDestroyed
        ? 'destroyed'
        : !root
          ? 'not mounted'
          : root.hasAttribute('hidden')
            ? 'mounted, hidden and inert'
            : 'open';
      status.textContent = `Palette nodes: ${nodes} (${state})`;
    }
    function open(): void {
      mount.show()?.querySelector('input')?.focus();
      report();
    }
    const button = (label: string, action: () => void): HTMLButtonElement => {
      const element = document.createElement('button');
      element.type = 'button';
      element.textContent = label;
      element.addEventListener('click', () => {
        action();
        report();
      });
      return element;
    };
    const hint = document.createElement('p');
    hint.textContent =
      'Focus a button below and press Mod+K to open. After destroy() the shortcut no longer works.';
    host.append(
      button('Open', open),
      button('Close', () => mount.hide()),
      button('destroy()', () => mount.destroy()),
    );
    current = mount;
    target.replaceChildren(host, hint, custom, status);
    report();
  },
};

export default example;