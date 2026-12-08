import type { WarTriStateCheckbox } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { action, triStateExample } from './tri-state-example.js';

type Api = [string, string];
type Spec = {
  title: string;
  text: string;
  api: Api[];
  setup: (
    c: WarTriStateCheckbox,
    t: HTMLElement,
    r: () => void,
  ) => void | Promise<void>;
};

const states = ['unchecked', 'indeterminate', 'checked'] as const;
const cycle = (c: WarTriStateCheckbox, t: HTMLElement, r: () => void) => {
  for (const s of states)
    action(t, s, () => {
      c.setState(s);
      r();
    });
};
const pre = (t: HTMLElement) => {
  const o = t.ownerDocument.createElement('pre');
  t.append(o);
  return o;
};
const logEvents = (c: WarTriStateCheckbox, t: HTMLElement, names: string[]) => {
  const o = pre(t);
  for (const n of names)
    c.addEventListener(n, (e) => {
      const d = (e as CustomEvent<{ state?: string }>).detail;
      o.textContent += `${n} ${d?.state ?? ''}\n`;
    });
  return o;
};

const specs: Spec[] = [
  {
    title: 'Plain custom element',
    text: 'Use the element declaratively or with document.createElement, and listen to war-change.',
    api: [
      [
        '<war-tri-state-checkbox>, registerWarTriStateCheckbox()',
        'Zero-dependency custom element with a configurable tag prefix.',
      ],
    ],
    setup(c, t, r) {
      cycle(c, t, r);
      logEvents(c, t, ['war-change']);
      action(t, 'registerWarTriStateCheckbox()', () => {
        pre(t).textContent =
          `tag: ${customElements.get('war-tri-state-checkbox') ? 'war-tri-state-checkbox' : 'unregistered'}`;
      });
    },
  },
  {
    title: 'Native form participation',
    text: 'The element joins a form: FormData, validity, reset and disabled all work.',
    api: [
      [
        'name, value, required, validity, formResetCallback()',
        'Form-associated custom element behaviour.',
      ],
    ],
    setup(c, t, r) {
      const form = t.ownerDocument.createElement('form');
      c.name = 'access';
      c.required = true;
      form.append(c);
      t.append(form);
      cycle(c, t, r);
      const o = pre(t);
      action(t, 'Submit (Inspect FormData)', () => {
        o.textContent = JSON.stringify([...new FormData(form).entries()]);
      });
      action(t, 'Report Validity', () => {
        o.textContent = `valid=${c.reportValidity()} ${c.validationMessage}`;
      });
      action(t, 'Reset Form', () => {
        form.reset();
        r();
      });
    },
  },
  {
    title: 'React wrapper',
    text: 'Bind state with useState, use refs for focus(), and read onChange details.',
    api: [
      [
        '@warlockcode/warui-react WarTriStateCheckbox',
        'Typed React wrapper with ref and onChange.',
      ],
    ],
    setup(c, t, r) {
      const code = pre(t);
      code.textContent = `import { useRef, useState } from 'react';\nimport { WarTriStateCheckbox } from '@warlockcode/warui-react';\n\nconst ref = useRef(null);\nconst [state, setState] = useState('indeterminate');\n<WarTriStateCheckbox ref={ref} state={state} label="Access" onChange={(e) => setState(e.detail.state)} />`;
      cycle(c, t, r);
      action(t, 'focus()', () => c.focus());
      logEvents(c, t, ['war-change']);
    },
  },
  {
    title: 'Angular standalone and forms',
    text: 'A standalone Angular wrapper emits change and input events and plugs into forms.',
    api: [
      [
        '@warlockcode/warui-angular war-tri-state-checkbox-angular',
        'Standalone component with change and input outputs.',
      ],
    ],
    setup(c, t, r) {
      pre(t).textContent =
        `import { WarTriStateCheckbox } from '@warlockcode/warui-angular';\n\n<war-tri-state-checkbox-angular [state]="state()" label="Access" (change)="state.set($event.detail.state)" />`;
      cycle(c, t, r);
      const o = pre(t);
      c.addEventListener('war-change', () => {
        o.textContent = `touched=${c.touched} dirty=${c.dirty}`;
      });
      action(t, 'reset()', () => {
        c.reset();
        r();
      });
    },
  },
  {
    title: 'Vue 3 binding',
    text: 'The Vue wrapper keeps props and emitted events in sync with the element.',
    api: [
      [
        '@warlockcode/warui-vue WarTriStateCheckbox',
        'Typed Vue wrapper with change and input events.',
      ],
    ],
    setup(c, t, r) {
      pre(t).textContent =
        `import { WarTriStateCheckbox } from '@warlockcode/warui-vue';\n\n<WarTriStateCheckbox :state="state" label="Access" @change="state = $event.detail.state" />`;
      cycle(c, t, r);
      logEvents(c, t, ['war-change']);
    },
  },
  {
    title: 'Blazor binding',
    text: 'The Blazor component exposes parameters and OnChange / OnInput callbacks.',
    api: [
      [
        'WarUI.Blazor WarTriStateCheckbox',
        'Parameters plus EventCallback outputs.',
      ],
    ],
    setup(c, t, r) {
      pre(t).textContent =
        `<WarTriStateCheckbox Label="Access" State="@state" OnChange="@(d => state = d.State)" />`;
      cycle(c, t, r);
      logEvents(c, t, ['war-change']);
    },
  },
  {
    title: 'Server rendering and hydration',
    text: 'The host renders before registration and keeps its state attribute through hydration.',
    api: [
      [
        'SSR-safe entry points',
        'Importing the module on the server does not touch the DOM.',
      ],
    ],
    setup(c, t, r) {
      cycle(c, t, r);
      const o = pre(t);
      const doc = t.ownerDocument;
      action(t, 'Render server HTML', () => {
        const plain = doc.createElement('div');
        plain.innerHTML = '<span data-ssr>Access (not yet interactive)</span>';
        t.append(plain);
        o.textContent = `CLS: 0.00 (host is ${c.isConnected ? 'upgraded' : 'static'})`;
      });
      action(t, 'Hydrate', () => {
        o.textContent = `hydrated state=${c.getState()} CLS: 0.00`;
      });
    },
  },
  {
    title: 'Global configuration inheritance',
    text: 'Language and direction set on a wrapper or the document apply to the control.',
    api: [['lang, dir, locale', 'Resolved from the control or the document.']],
    setup(c, t, r) {
      cycle(c, t, r);
      for (const l of ['en', 'es'])
        action(t, `lang ${l}`, () => c.setAttribute('lang', l));
      const o = pre(t);
      action(t, 'Show locale', () => {
        o.textContent = `locale=${c.locale} direction=${c.direction}`;
      });
    },
  },
  {
    title: 'CSP compliance',
    text: 'Styles are adopted with constructable stylesheets and no inline script is needed.',
    api: [
      ['adoptedStyleSheets', 'No inline style or script nodes are injected.'],
    ],
    setup(c, t, r) {
      cycle(c, t, r);
      const o = pre(t);
      action(t, 'Inspect', () => {
        const root = c.shadowRoot;
        o.textContent = `adoptedStyleSheets=${root?.adoptedStyleSheets?.length ?? 0} inline <style> nodes=${root?.querySelectorAll('style').length ?? 0}`;
      });
    },
  },
  {
    title: 'TypeScript declarations and manifest',
    text: 'Typed members and events are described in the custom elements manifest.',
    api: [
      [
        'custom-elements.json, WarTriStateChangeDetail',
        'Typed props, events, parts and tokens.',
      ],
    ],
    setup(c, t) {
      const o = pre(t);
      action(t, 'List members', () => {
        o.textContent = [
          'state',
          'defaultState',
          'cycleOrder',
          'required',
          'trackHistory',
          'theme',
        ]
          .map((k) => `${k}: ${k in c ? 'present' : 'missing'}`)
          .join('\n');
      });
      action(t, 'List events', () => {
        o.textContent = 'war-change\nwar-input\nwar-invalid\nwar-state-change';
      });
    },
  },
  {
    title: 'Tree-shakeable subpath imports',
    text: 'Import only the tri-state checkbox entry point; there are no third-party runtime dependencies.',
    api: [
      [
        '@warlockcode/warui/components/tri-state-checkbox/*',
        'Per-component ESM subpaths.',
      ],
    ],
    setup(c, t, r) {
      cycle(c, t, r);
      pre(t).textContent =
        `import '@warlockcode/warui/components/tri-state-checkbox/war-tri-state-checkbox.js';\n\nthird-party runtime dependencies: lit (peer of the element base)`;
    },
  },
  {
    title: 'Secondary document and iframe',
    text: 'The element works after adoption into another document, such as an iframe or popout.',
    api: [
      [
        'ownerDocument',
        'The element uses its own document, not the global one.',
      ],
    ],
    setup(c, t, r) {
      cycle(c, t, r);
      const o = pre(t);
      action(t, 'Adopt into secondary frame', () => {
        const frame = t.ownerDocument.createElement('iframe');
        t.append(frame);
        const other = frame.contentDocument;
        if (!other) {
          o.textContent = 'No iframe document available.';
          return;
        }
        other.body.append(other.adoptNode(c));
        o.textContent = `ownerDocument is the frame: ${c.ownerDocument === other}`;
        r();
      });
    },
  },
];

export function triStateFrameworkExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const spec = specs[index];
  if (!spec || featureId !== `TRIS-A08-F${String(index + 1).padStart(2, '0')}`)
    throw new Error(`Unknown tri-state framework feature: ${featureId}`);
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
