import type { Example } from '../../lib/examples.js';
import {
  createDockModel,
  demoButton,
  demoToggle,
  dockPresets,
  mountDock,
  type DockModel,
} from '../../lib/dock-demo.js';

const source = `import { createDockModel } from '@warlockcode/warui-core';

const model = createDockModel({
  version: 1,
  root: {
    type: 'split',
    orientation: 'vertical',
    sizes: [0.75, 0.25],
    children: [
      { type: 'tabs', id: 'editor', panes: [{ id: 'main-ts', title: 'main.ts' }] },
      { type: 'tabs', id: 'console', panes: [{ id: 'output', title: 'Output' }] },
    ],
  },
});

model.on('ready', () => console.log('first render complete'));
console.log(model.getLayout());`;

export default {
  featureId: 'DOCK-A01-F01',
  title: 'Declarative JSON layout tree',
  description:
    'Describe a whole docked workspace as one plain JSON object. The model validates and normalizes it, and getLayout() returns the result.',
  expectedBehavior:
    'Editing the JSON and pressing Apply re-renders the dock to match the tree. Node badges show the type of each region. Invalid JSON shows an inline error and the previous layout stays on screen.',
  status: 'experimental',
  controls: [
    {
      name: 'preset',
      label: 'Preset',
      type: 'select',
      default: 'three-region',
      options: [
        { value: 'minimal', label: 'Minimal' },
        { value: 'three-region', label: 'Three-region' },
        { value: 'deeply-nested', label: 'Deeply nested' },
      ],
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createDockModel',
      type: '(layout: unknown, options?: DockModelOptions) => DockModel',
      description:
        'Validates and normalizes a layout object. Throws DockLayoutError for invalid input such as functions, unknown node types or duplicate ids.',
    },
    {
      kind: 'Option',
      name: 'layout',
      type: '{ version?: 1; root?: DockNode }',
      description:
        'Plain JSON only. A missing root becomes an empty split. Unknown properties are preserved.',
    },
    {
      kind: 'Property',
      name: 'root / type / children',
      type: "'split' | 'tabs'",
      description:
        'Every node has a type discriminator and an id (generated in document order when missing). Splits have children; tab groups have panes.',
    },
    {
      kind: 'Method',
      name: 'getLayout',
      type: '() => DockLayout',
      description: 'Returns a deep snapshot of the normalized layout.',
    },
    {
      kind: 'Event',
      name: 'ready',
      type: '() => void',
      description:
        'Fires exactly once, after the first render calls markReady().',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const presetName = String(values.preset);
    const preset = (dockPresets[presetName] ?? dockPresets['three-region'])?.();
    let showBadges = false;
    let view: ReturnType<typeof mountDock> | undefined;
    let model: DockModel | undefined;

    const layoutBox = doc.createElement('div');
    layoutBox.style.cssText =
      'display:grid;grid-template-columns:repeat(auto-fit,minmax(18rem,1fr));gap:1rem';
    const editor = doc.createElement('textarea');
    editor.rows = 16;
    editor.setAttribute('aria-label', 'Layout JSON');
    editor.style.cssText = 'font-family:monospace;inline-size:100%';
    editor.value = JSON.stringify(preset, null, 2);
    const status = doc.createElement('p');
    status.setAttribute('role', 'alert');
    const stage = doc.createElement('div');

    const apply = (): void => {
      let next: DockModel;
      try {
        next = createDockModel(JSON.parse(editor.value) as unknown);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        status.textContent = `Invalid layout: ${message}`;
        return;
      }
      const warnings = next.getWarnings();
      status.textContent = warnings.length
        ? `Applied with ${warnings.length} warning(s): ${warnings.map((w) => w.message).join(' ')}`
        : 'Layout applied.';
      view?.destroy();
      model = next;
      view = mountDock(stage, model, { label: 'Dock preview', showBadges });
    };

    const left = doc.createElement('div');
    left.append(
      editor,
      demoButton(doc, 'Apply', apply),
      demoToggle(doc, 'Show node type badges', false, (checked) => {
        showBadges = checked;
        view?.setBadges(checked);
      }),
      status,
    );
    layoutBox.append(left, stage);
    target.append(layoutBox);
    apply();
    void model;
  },
} satisfies Example;