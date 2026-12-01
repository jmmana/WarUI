import type { Example } from '../../lib/examples';
import {
  TreeDiagnostics,
  TreeIndexer,
} from '../../../../../packages/core/src/treeview/index.js';

interface Item {
  id: string;
  name: string;
}

const items: Item[] = Array.from({ length: 100 }, (_, i) => ({
  id: `item-${i}`,
  name: `Item ${i}`,
}));

const example: Example = {
  featureId: 'TREE-A01-F26',
  title: 'Development-mode data diagnostics overlay',
  description:
    'An opt-in development overlay shows resolved keys, diagnostics, accessor misuse and reconciliation statistics for every update. It sends no telemetry, makes no network calls and is removable by tree-shaking when its flag is statically false.',
  expectedBehavior:
    "With the misconfigured key function the overlay warns 'keys unstable: 100% of nodes replaced on reload' and suggests a fix. Turning the misconfiguration off and reloading twice clears the warning.",
  status: 'experimental',
  api: [
    {
      kind: 'option',
      name: 'devDiagnostics',
      type: 'TreeDiagnostics | undefined',
      description:
        'Pass a TreeDiagnostics instance as the indexer diagnostics option only when your own dev flag is on, so production builds can drop it.',
    },
    {
      kind: 'method',
      name: 'getDiagnostics',
      type: '() => readonly TreeDiagnostic[]',
      description: 'Diagnostics of the latest update.',
    },
    {
      kind: 'property',
      name: 'reconcileStats',
      type: 'ReconcileStats | undefined',
      description:
        'Added, removed, updated, unchanged, duplicate, invalid and orphan counts of the latest update.',
    },
  ],
  controls: [
    {
      name: 'misconfigured',
      label: 'Misconfigured key function (random ids)',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'overlay',
      label: 'Show diagnostics overlay',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: {
    html: `import { TreeDiagnostics, TreeIndexer } from '@warlockcode/warui-core';

const devDiagnostics = true; // your own build flag; drop it in production
const diagnostics = devDiagnostics ? new TreeDiagnostics() : undefined;

const indexer = new TreeIndexer({
  getKey: (item) => item.id, // not: crypto.randomUUID()
  diagnostics,
});
await indexer.load(items);
console.log(diagnostics?.getDiagnostics(), diagnostics?.reconcileStats);`,
    react: `import { TreeDiagnostics, TreeIndexer } from '@warlockcode/warui-core';

// No React wrapper exists for this API yet: use the framework-free core.
const diagnostics = import.meta.env.DEV ? new TreeDiagnostics() : undefined;
const indexer = new TreeIndexer({ getKey: (item) => item.id, diagnostics });`,
    angular: `import { TreeDiagnostics, TreeIndexer } from '@warlockcode/warui-core';

// No Angular wrapper exists for this API yet: use the framework-free core.
private readonly diagnostics = isDevMode() ? new TreeDiagnostics() : undefined;
private readonly indexer = new TreeIndexer({ getKey: (i: Item) => i.id, diagnostics: this.diagnostics });`,
    vue: `import { TreeDiagnostics, TreeIndexer } from '@warlockcode/warui-core';

// No Vue wrapper exists for this API yet: use the framework-free core.
const diagnostics = import.meta.env.DEV ? new TreeDiagnostics() : undefined;
const indexer = new TreeIndexer({ getKey: (item) => item.id, diagnostics });`,
    blazor: `// No WarUI.Blazor wrapper exists for this API yet.
// Diagnostics are a TypeScript core API and are not exposed to C# today.`,
  },
  render(target, values) {
    target.replaceChildren();
    const misconfigured = values['misconfigured'] === true;
    const overlayOn = values['overlay'] === true;

    const diagnostics = overlayOn ? new TreeDiagnostics<Item>() : undefined;
    const indexer = new TreeIndexer<Item>({
      getKey: (item) =>
        misconfigured ? Math.random().toString(36).slice(2) : item.id,
      ...(diagnostics ? { diagnostics } : {}),
    });

    const list = document.createElement('ul');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Reload';
    target.append(button, list);

    let updates = 0;
    const overlay = document.createElement('aside');
    overlay.setAttribute('aria-label', 'Data diagnostics');
    if (diagnostics) target.append(overlay);

    const paint = (): void => {
      const index = indexer.index;
      list.replaceChildren(
        ...[...(index?.entries.values() ?? [])].slice(0, 5).map((entry) => {
          const li = document.createElement('li');
          li.textContent = `${entry.item.name} (key: ${entry.key})`;
          return li;
        }),
      );
      if (!diagnostics) return;
      const stats = diagnostics.reconcileStats;
      const heading = document.createElement('strong');
      heading.textContent = `Data diagnostics, update ${updates}`;
      const summary = document.createElement('p');
      summary.textContent = stats
        ? `${stats.total} rows: added ${stats.added}, removed ${stats.removed}, updated ${stats.updated}, unchanged ${stats.unchanged}`
        : 'No update yet';
      const found = diagnostics.getDiagnostics();
      const notes = found.length
        ? found.map((d) => {
            const p = document.createElement('p');
            p.textContent = `Warning: ${d.message}. ${d.suggestion}`;
            return p;
          })
        : [Object.assign(document.createElement('p'), { textContent: 'No data problems detected.' })];
      overlay.replaceChildren(heading, summary, ...notes);
    };

    const reload = async (): Promise<void> => {
      updates++;
      await indexer.load(items.map((item) => ({ ...item })));
      paint();
    };

    button.addEventListener('click', () => {
      void reload();
    });

    void reload().then(reload);
  },
};

export default example;