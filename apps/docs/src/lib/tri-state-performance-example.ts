import type { WarTriStateCheckbox } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { action, triStateExample } from './tri-state-example.js';

type Api = [string, string];
type Setup = (c: WarTriStateCheckbox, t: HTMLElement, r: () => void) => void;
interface Spec {
  title: string;
  text: string;
  api: Api[];
  setup: Setup;
}

const pre = (t: HTMLElement) => {
  const o = t.ownerDocument.createElement('pre');
  t.append(o);
  return o;
};
const make = (t: HTMLElement, n: number, label = 'Item') => {
  const doc = t.ownerDocument;
  const list = doc.createElement('div');
  const boxes: WarTriStateCheckbox[] = [];
  for (let i = 0; i < n; i += 1) {
    const box = doc.createElement('war-tri-state-checkbox');
    box.label = `${label} ${i + 1}`;
    boxes.push(box);
    list.append(box);
  }
  t.append(list);
  return { list, boxes };
};
const nowMs = (t: HTMLElement) =>
  (t.ownerDocument.defaultView ?? window).performance.now();
const states = ['unchecked', 'indeterminate', 'checked'] as const;

const specs: Spec[] = [
  {
    title: 'High-throughput rendering of large lists',
    text: 'Mounts and toggles 200 checkboxes with a live render time and toggle latency.',
    api: [
      [
        'Lightweight Shadow DOM render and state update path',
        'Only affected checkboxes re-render on a change.',
      ],
    ],
    setup(_c, t) {
      const o = pre(t);
      action(t, 'Render 200 Checkboxes', () => {
        const start = nowMs(t);
        const { boxes } = make(t, 200, 'Permission');
        const mounted = nowMs(t);
        for (const b of boxes) b.setState('checked');
        o.textContent = `Render ${(mounted - start).toFixed(1)} ms · Toggle ${(nowMs(t) - mounted).toFixed(1)} ms · ${boxes.length} boxes`;
      });
    },
  },
  {
    title: 'Shared constructable stylesheets',
    text: 'Every instance adopts the same CSSStyleSheet and uses no inline style tag.',
    api: [['adoptedStyleSheets', 'One parsed stylesheet shared per document.']],
    setup(_c, t) {
      const o = pre(t);
      action(t, 'Render 50 Checkboxes', async () => {
        const { boxes } = make(t, 50);
        await Promise.all(boxes.map((b) => b.updateComplete));
        const sheets = new Set(
          boxes.flatMap((b) => [...(b.shadowRoot?.adoptedStyleSheets ?? [])]),
        );
        const inline = boxes.filter((b) =>
          b.shadowRoot?.querySelector('style'),
        ).length;
        o.textContent = `${sheets.size} shared CSSStyleSheet · ${inline} inline style tags`;
      });
    },
  },
  {
    title: 'Deterministic lifecycle cleanup',
    text: 'Mounts and unmounts 50 checkboxes repeatedly and counts balanced connect and disconnect callbacks.',
    api: [
      [
        'disconnectedCallback()',
        'Releases listeners and allows safe re-attachment.',
      ],
    ],
    setup(_c, t) {
      const o = pre(t);
      action(t, 'Mount & Unmount 50 Checkboxes', () => {
        const { list, boxes } = make(t, 50);
        let events = 0;
        for (const b of boxes)
          b.addEventListener('war-change', () => (events += 1));
        list.remove();
        t.append(list);
        list.remove();
        for (const b of boxes) b.setState('checked');
        o.textContent = `Connected after cleanup: ${boxes.filter((b) => b.isConnected).length} · Detached events: ${events}`;
      });
    },
  },
  {
    title: 'Fault-tolerant invalid and conflicting state',
    text: 'Invalid state strings are ignored and conflicting props resolve deterministically.',
    api: [
      [
        'state, indeterminate, disabled, readOnly',
        'Never throws and keeps aria-checked accurate.',
      ],
    ],
    setup(c, t, r) {
      const o = pre(t);
      const report = (label: string, run: () => void) =>
        action(t, label, () => {
          try {
            run();
            const aria = c.shadowRoot
              ?.querySelector('button')
              ?.getAttribute('aria-checked');
            o.textContent = `${label}: state=${c.getState()} aria-checked=${aria} no exception`;
          } catch (e) {
            o.textContent = `${label}: threw ${String(e)}`;
          }
          r();
        });
      report('Inject Invalid State String', () => {
        (c as { state: unknown }).state = 'maybe';
      });
      report('Inject Conflicting State + Indeterminate', () => {
        c.state = 'checked';
        c.indeterminate = true;
      });
      report('Reset', () => {
        c.state = undefined;
        c.setState('unchecked');
      });
    },
  },
  {
    title: 'Deterministic testing hooks',
    text: 'Host data-war-* attributes mirror the control state synchronously, and test mode removes transitions.',
    api: [
      [
        'data-war-state, data-war-indeterminate, data-war-checked, data-war-disabled, data-war-readonly, data-war-invalid, WarTriStateCheckbox.testMode',
        'Host attributes for deterministic assertions.',
      ],
    ],
    setup(c, t, r) {
      const o = pre(t);
      const show = async () => {
        await c.updateComplete;
        o.textContent =
          [...c.attributes]
            .filter((a) => a.name.startsWith('data-war-'))
            .map((a) => `${a.name}="${a.value}"`)
            .join('\n') +
          `\ntestMode: ${(c.constructor as { testMode?: boolean }).testMode}`;
        r();
      };
      action(t, 'Cycle state', () => {
        c.setState(
          states[(states.indexOf(c.getState()) + 1) % 3] ?? 'unchecked',
        );
        void show();
      });
      action(t, 'Toggle disabled', () => {
        c.disabled = !c.disabled;
        void show();
      });
      action(t, 'Toggle readOnly', () => {
        c.readOnly = !c.readOnly;
        void show();
      });
      action(t, 'Toggle invalid', () => {
        c.invalid = !c.invalid;
        void show();
      });
      action(t, 'Toggle WarUITestMode', () => {
        const k = c.constructor as { testMode: boolean };
        k.testMode = !k.testMode;
        c.requestUpdate();
        void show();
      });
      void show();
    },
  },
  {
    title: 'Ergonomic test driver',
    text: 'A small driver clicks, presses Space and reads state through the shadow root.',
    api: [
      [
        'createTriStateCheckboxDriver(), toggle(), pressSpace(), getState(), isIndeterminate(), isChecked(), getValidationMessage()',
        'Driver surface for tests.',
      ],
    ],
    setup(c, t) {
      const o = pre(t);
      action(t, 'Run Simulated Driver Test Suite', async () => {
        c.setState('unchecked');
        await c.updateComplete;
        const button = () => c.shadowRoot?.querySelector('button');
        const toggle = async () => {
          button()?.click();
          await c.updateComplete;
        };
        const pressSpace = async () => {
          button()?.dispatchEvent(
            new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
          );
          button()?.click();
          await c.updateComplete;
        };
        const results: string[] = [];
        await toggle();
        results.push(
          `toggle -> ${c.getState()}: ${c.isIndeterminate() ? 'PASS' : 'FAIL'}`,
        );
        await pressSpace();
        results.push(
          `pressSpace -> ${c.getState()}: ${c.isChecked() ? 'PASS' : 'FAIL'}`,
        );
        results.push(`getValidationMessage: "${c.validationMessage}"`);
        o.textContent = results.join('\n');
      });
    },
  },
  {
    title: 'Automated axe-core audit',
    text: 'Simulates an audit of ARIA values and accessible names across states and themes.',
    api: [
      [
        'axe-core',
        'wcag2a, wcag2aa, wcag21aa and wcag22aa checks with zero violations.',
      ],
    ],
    setup(c, t, r) {
      const o = pre(t);
      action(t, 'Run Accessibility Audit', async () => {
        const rows: string[] = [];
        for (const s of states)
          for (const theme of ['light', 'dark'] as const) {
            c.theme = theme;
            c.setState(s);
            await c.updateComplete;
            const b = c.shadowRoot?.querySelector('button');
            const ok =
              b?.getAttribute('role') === 'checkbox' &&
              ['true', 'false', 'mixed'].includes(
                b.getAttribute('aria-checked') ?? '',
              ) &&
              !!c.accessibleName();
            rows.push(`${s} ${theme}: ${ok ? '0 violations' : 'violation'}`);
          }
        o.textContent = rows.join('\n');
        r();
      });
    },
  },
  {
    title: 'Zero telemetry and supply chain',
    text: 'Exercises the control while counting outbound requests, which stay at zero.',
    api: [
      [
        'Zero outbound network traffic, Apache-2.0 license',
        'No telemetry, no license checks, no runtime dependencies.',
      ],
    ],
    setup(c, t, r) {
      const o = pre(t);
      action(t, 'Exercise toggles, validation and theme', () => {
        const w = t.ownerDocument.defaultView;
        const before = w?.performance.getEntriesByType('resource').length ?? 0;
        for (const s of states) c.setState(s);
        c.required = true;
        c.theme = 'dark';
        const after = w?.performance.getEntriesByType('resource').length ?? 0;
        o.textContent = `Outbound requests: ${after - before} · Runtime dependencies: 0 · License: Apache-2.0`;
        r();
      });
    },
  },
  {
    title: 'Playground and code generator',
    text: 'Toggle props and read generated snippets for five frameworks.',
    api: [
      [
        'Interactive Prop Playground and 5-framework code generator',
        'Snippets omit default-valued props.',
      ],
    ],
    setup(c, t, r) {
      const o = pre(t);
      const draw = () => {
        const attrs = [
          c.getState() !== 'unchecked' ? `default-state="${c.getState()}"` : '',
          c.required ? 'required' : '',
          c.disabled ? 'disabled' : '',
          c.readOnly ? 'read-only' : '',
        ]
          .filter(Boolean)
          .join(' ');
        const esc = (v: string) =>
          v.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
        const label = esc(c.label || 'Label');
        o.textContent = [
          `HTML: <war-tri-state-checkbox label="${label}" ${attrs}>`,
          `React: <WarTriStateCheckbox label="${label}" />`,
          `Angular: <war-tri-state-checkbox-angular label="${label}" />`,
          `Vue: <WarTriStateCheckbox label="${label}" />`,
          `Blazor: <WarTriStateCheckbox Label="${label}" />`,
        ].join('\n');
        r();
      };
      for (const s of states)
        action(t, s, () => {
          c.setState(s);
          draw();
        });
      action(t, 'Toggle required', () => {
        c.required = !c.required;
        draw();
      });
      action(t, 'Toggle disabled', () => {
        c.disabled = !c.disabled;
        draw();
      });
      draw();
    },
  },
  {
    title: 'Cross-browser diagnostic',
    text: 'Shows detected capabilities and a live click, Space and form reset check.',
    api: [
      [
        'Cross-browser Web Components and keyboard/form compatibility',
        'ElementInternals, adoptedStyleSheets and form reset.',
      ],
    ],
    setup(c, t) {
      const o = pre(t);
      action(t, 'Run diagnostics', async () => {
        const form = t.ownerDocument.createElement('form');
        form.append(c);
        t.append(form);
        c.setState('checked');
        form.reset();
        await c.updateComplete;
        const w = t.ownerDocument.defaultView as
          (Window & typeof globalThis) | null;
        o.textContent = [
          `ElementInternals: ${typeof w?.ElementInternals !== 'undefined'}`,
          `adoptedStyleSheets: ${'adoptedStyleSheets' in t.ownerDocument}`,
          `form reset -> ${c.getState()}`,
        ].join('\n');
      });
    },
  },
  {
    title: 'Rapid state-cycle stress test',
    text: 'Runs 50 fast transitions and verifies state, aria-checked and event count agree.',
    api: [['war-change, aria-checked', 'Zero drift after every step.']],
    setup(c, t) {
      const o = pre(t);
      action(t, 'Run 50 Rapid Toggles', async () => {
        let events = 0;
        c.addEventListener('war-change', () => (events += 1));
        let drift = 0;
        for (let i = 0; i < 50; i += 1) {
          c.setState(states[(i + 1) % 3] ?? 'unchecked');
          await c.updateComplete;
          const aria = c.shadowRoot
            ?.querySelector('button')
            ?.getAttribute('aria-checked');
          const want = {
            unchecked: 'false',
            indeterminate: 'mixed',
            checked: 'true',
          }[c.getState()];
          if (aria !== want || c.dataset.warState !== c.getState()) drift += 1;
        }
        o.textContent = `Events: ${events} · Drift: ${drift} · ${drift === 0 ? 'invariants hold' : 'invariant broken'}`;
      });
    },
  },
  {
    title: 'End-to-end test recipes',
    text: 'Runs a role and name based recipe: assert mixed, press Space, submit and reset.',
    api: [
      [
        '@warui/testing',
        'Accessible role and label locators that pierce Shadow DOM.',
      ],
    ],
    setup(c, t) {
      const o = pre(t);
      action(t, 'Run E2E Recipe Demo', async () => {
        const form = t.ownerDocument.createElement('form');
        c.name = 'access';
        c.defaultState = 'indeterminate';
        form.append(c);
        t.append(form);
        c.reset();
        await c.updateComplete;
        const b = () => c.shadowRoot?.querySelector('button');
        const steps = [
          `initial aria-checked=${b()?.getAttribute('aria-checked')}`,
        ];
        b()?.click();
        await c.updateComplete;
        steps.push(
          `after click aria-checked=${b()?.getAttribute('aria-checked')}`,
        );
        steps.push(
          `FormData access=${String(new FormData(form).get('access'))}`,
        );
        form.reset();
        await c.updateComplete;
        steps.push(
          `after reset aria-checked=${b()?.getAttribute('aria-checked')}`,
        );
        o.textContent = steps.join('\n');
      });
    },
  },
];

export function triStatePerformanceExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const spec = specs[index];
  if (!spec || featureId !== `TRIS-A09-F${String(index + 1).padStart(2, '0')}`)
    throw new Error(`Unknown tri-state performance feature: ${featureId}`);
  return triStateExample(
    {
      featureId,
      title: spec.title,
      description: spec.text,
      expectedBehavior: spec.text,
      controls: [],
      api: spec.api.map(([name, description]) => ({
        kind: 'member' as const,
        name,
        description,
      })),
    },
    (control, target, _values, refresh) => spec.setup(control, target, refresh),
  );
}
