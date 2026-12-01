import type { Example } from '../../lib/examples';

const pending =
  '// Not available yet: wrapper props are generated from the Custom Elements Manifest once the command palette element exposes this API.';

const html = [
  "import { HotkeyRegistry, resolvePlatform } from '@warlockcode/warui';",
  '',
  "const apple = resolvePlatform() === 'mac';",
  'const registry = new HotkeyRegistry();',
  "host.addEventListener('war-hotkey-conflict', (event) =>",
  '  console.log(event.detail.instances));',
  '',
  "registry.register(host, 'Mod+W', { apple, devWarnings: true });",
  '// => warnings: [{ kind: "reserved", ... }]',
  'console.log(registry.getActiveHotkeys());',
].join('\n');

const example: Example = {
  featureId: 'COMM-A01-F22',
  title: 'Hotkey Conflict Detection and Dev Diagnostics',
  description:
    'In development builds, duplicate, browser-reserved and malformed hotkeys are reported with the reason.',
  expectedBehavior:
    'Entering a conflicting, reserved or malformed binding shows a warning in the panel and in the console, along with the reason.',
  status: 'experimental',
  api: [
    {
      kind: 'method',
      name: 'getActiveHotkeys()',
      type: 'readonly ActiveHotkey[]',
      description: 'Returns every active binding.',
    },
    {
      kind: 'option',
      name: 'devWarnings',
      type: 'boolean',
      description:
        'Enables warnings, console output and the conflict event. Off by default.',
    },
    {
      kind: 'event',
      name: 'hotkeyConflict',
      type: 'war-hotkey-conflict',
      description:
        'detail.instances lists every instance involved; it is dispatched on each of them.',
    },
  ],
  controls: [
    { name: 'binding', label: 'Binding', type: 'text', default: 'Mod+K' },
    {
      name: 'devWarnings',
      label: 'devWarnings',
      type: 'checkbox',
      default: true,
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
    const { HotkeyRegistry, resolvePlatform } = await import(
      '@warlockcode/warui'
    );
    const apple = resolvePlatform() === 'mac';
    const devWarnings = values.devWarnings === true;
    const registry = new HotkeyRegistry();
    const names = new Map<object, string>();
    const lines: string[] = [];

    const add = (shortcut: string, name: string, listen = false): void => {
      const owner = document.createElement('div');
      names.set(owner, name);
      if (listen)
        owner.addEventListener('war-hotkey-conflict', (event) => {
          const { instances } = (
            event as CustomEvent<{ instances: object[] }>
          ).detail;
          lines.push(
            `hotkeyConflict: ${instances.map((i) => names.get(i)).join(', ')}`,
          );
        });
      try {
        const { warnings } = registry.register(owner, shortcut, {
          apple,
          devWarnings,
        });
        for (const w of warnings) lines.push(`${w.kind}: ${w.message}`);
      } catch (error) {
        lines.push(`error: ${(error as Error).message}`);
      }
    };

    add('Mod+K', 'Palette A');
    add('Mod+Shift+P', 'Palette B');
    add(String(values.binding), 'Palette C', true);

    const section = (title: string, items: string[]): HTMLElement[] => {
      const heading = document.createElement('h3');
      heading.textContent = title;
      const list = document.createElement('ul');
      for (const item of items) {
        const li = document.createElement('li');
        li.textContent = item;
        list.append(li);
      }
      return [heading, list];
    };
    target.replaceChildren(
      ...section(
        'Active bindings',
        registry
          .getActiveHotkeys()
          .map((h) => `${names.get(h.owner)}: ${h.shortcut} → ${h.normalized}`),
      ),
      ...section('Diagnostics', lines.length ? lines : ['No warnings']),
    );
  },
};

export default example;