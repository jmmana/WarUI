import {
  createPanelModel,
  type PanelDefinition,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { createPanelView } from '../../lib/panel-demo.js';

const sample = JSON.stringify(
  [
    { id: 'revenue', title: 'Revenue', x: 0, y: 0, w: 6, h: 2 },
    { id: 'orders', title: 'Orders', x: 6, y: 0, w: 6, h: 1 },
    { id: 'alerts', title: 'Alerts', x: 6, y: 1, w: 6, h: 1 },
  ],
  null,
  2,
);

const source = `const model = createPanelModel({ columns: 12 });
const change = model.setPanels(definitions); // PanelDefinition[]
// change: { added, removed, kept, updated } (diffed by id)
model.getPanels(); // normalized, with every default filled in`;

export default {
  featureId: 'DASH-A02-F02',
  title: 'Programmatic panel definitions via options',
  description:
    'A JSON editor beside the dashboard holds three panel definitions. Apply replaces the panel set.',
  expectedBehavior:
    'Apply replaces the panel set. Panels with unchanged ids keep their DOM and the text typed in their Note field; new ids are added and missing ids are removed. Invalid JSON shows an inline error and leaves the dashboard unchanged.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Option', name: 'panels', type: 'PanelDefinition[]', description: 'Panel definitions. Wins over markup children, with a warning.' },
    { kind: 'Type', name: 'PanelDefinition', type: '{ id?, x?, y?, w?, h?, title? }', description: 'Plain definition object; all fields optional.' },
    { kind: 'Method', name: 'setOptions', type: '({ panels })', description: 'Re-applies definitions, diffing by id.' },
    { kind: 'Method', name: 'getPanels', type: '() => NormalizedPanel[]', description: 'Normalized copies with all defaults filled in.' },
    { kind: 'Slot', name: 'empty', description: 'Shown when the panel set is empty.' },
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
    const model = createPanelModel({ columns: 12 });
    const view = createPanelView(doc);
    const settings = {
      designColumns: 12,
      columns: 12,
      rowHeight: 60,
      showGrid: false,
      label: 'Panels from definitions',
    };

    const wrap = doc.createElement('div');
    wrap.style.cssText = 'display:flex;gap:1rem;flex-wrap:wrap';
    const editor = doc.createElement('div');
    const label = doc.createElement('label');
    label.textContent = 'Panel definitions (JSON)';
    const textarea = doc.createElement('textarea');
    textarea.rows = 14;
    textarea.cols = 44;
    textarea.spellcheck = false;
    textarea.value = sample;
    label.append(doc.createElement('br'), textarea);
    const error = doc.createElement('p');
    error.setAttribute('role', 'alert');
    const info = doc.createElement('p');
    info.setAttribute('role', 'status');
    const normalized = doc.createElement('pre');
    normalized.setAttribute('aria-label', 'Normalized panels');

    const show = () => {
      view.update(model.getPanels(), settings);
      normalized.textContent = JSON.stringify(model.getPanels(), null, 2);
    };

    const apply = () => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(textarea.value);
      } catch (e) {
        error.textContent = `Invalid JSON: ${e instanceof Error ? e.message : String(e)}`;
        return;
      }
      if (!Array.isArray(parsed)) {
        error.textContent = 'Expected a JSON array of panel definitions.';
        return;
      }
      error.textContent = '';
      const change = model.setPanels(parsed as (PanelDefinition | null)[]);
      info.textContent = `added: [${change.added}] removed: [${change.removed}] kept: [${change.kept}] updated: [${change.updated}]`;
      show();
    };

    editor.append(
      label,
      action(doc, 'Apply', apply),
      action(doc, 'Reset to sample', () => {
        textarea.value = sample;
        apply();
      }),
      error,
      info,
    );
    const side = doc.createElement('div');
    side.append(view.element, normalized);
    wrap.append(editor, side);
    target.append(wrap);
    apply();
    info.textContent = '';
  },
} satisfies Example;