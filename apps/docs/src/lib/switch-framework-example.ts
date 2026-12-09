import type * as WarUI from '@warlockcode/warui';
import {
  actionButton,
  readout,
  setButtons,
  switchAreaExample,
  type LiveSwitch,
  type SwitchFeature,
} from './switch-example.js';

type Switch = WarUI.WarSwitch;
const api = (el: LiveSwitch) => el as unknown as Switch;
const lib = () => import('@warlockcode/warui');

/** Shows a framework snippet and a state panel that follows the live element. */
function integration(el: LiveSwitch, target: HTMLElement, code: string): void {
  readout(target).textContent = code;
  const state = readout(target);
  const sync = () => {
    state.textContent = `state: { checked: ${api(el).checked} }`;
  };
  sync();
  el.addEventListener('war-change', () => queueMicrotask(sync));
  actionButton(target, 'Set from the host', () => {
    api(el).setChecked(!api(el).checked);
  });
}

const features: SwitchFeature[] = [
  {
    title: 'Plain JavaScript usage',
    text: 'The element works without a build; events are standard DOM events.',
    label: 'Plain element',
    attrs: [],
    setup: (el, t) => {
      integration(
        el,
        t,
        `<war-switch name="wifi">Wi-Fi</war-switch>\nel.addEventListener('war-change', (e) => console.log(e.detail.state));`,
      );
      setButtons(t, el, 'disabled', [true, false]);
    },
  },
  {
    title: 'React integration',
    text: 'Controlled and uncontrolled modes work and refs expose the element.',
    label: 'React state',
    attrs: [],
    setup: (el, t) => {
      integration(
        el,
        t,
        `const [on, setOn] = useState(false);\nconst ref = useRef(null);\n<WarSwitch ref={ref} controlled checked={on}\n  onChange={(e) => setOn(e.detail.checked)}>React</WarSwitch>`,
      );
      setButtons(t, el, 'controlled', [true, false]);
    },
  },
  {
    title: 'Angular integration',
    text: 'Inputs and the change output bind in templates, also without zones.',
    label: 'Angular signal',
    attrs: [],
    setup: (el, t) =>
      integration(
        el,
        t,
        `<war-switch-angular [checked]="on()" (change)="on.set($event.detail.checked)">\n  Angular\n</war-switch-angular>`,
      ),
  },
  {
    title: 'Vue integration',
    text: 'v-model carries the form value, slots work and updates do not loop.',
    label: 'Vue store',
    attrs: [['on-value', 'yes']],
    setup: (el, t) =>
      integration(
        el,
        t,
        `<WarSwitch v-model="store.value" on-value="yes" @change="log">\n  Vue\n</WarSwitch>`,
      ),
  },
  {
    title: 'Blazor integration',
    text: 'Parameters and event callbacks keep the model in step.',
    label: 'Blazor model',
    attrs: [],
    setup: (el, t) =>
      integration(
        el,
        t,
        `<WarSwitch @bind-Value="model.Value" Checked="model.On" OnChange="Changed">\n  Blazor\n</WarSwitch>`,
      ),
  },
  {
    title: 'Forms and state integration',
    text: 'Native FormData, validity and dirty state work with form libraries.',
    label: 'Subscribe',
    attrs: [['name', 'subscribe']],
    setup: (el, t) => {
      const form = t.ownerDocument.createElement('form');
      form.append(el);
      t.prepend(form);
      const out = readout(t);
      for (const library of [
        'react-hook-form Controller',
        'Angular FormControl',
      ])
        actionButton(t, library, () => {
          out.textContent = `${library}\nvalue: ${JSON.stringify([...new FormData(form)])}\ndirty: ${api(el).dirty}`;
        });
      actionButton(t, 'reset()', () => form.reset());
    },
  },
  {
    title: 'Server-side rendering and hydration',
    text: 'Server markup works without scripts and upgrades without mismatch.',
    label: 'Client copy',
    attrs: [],
    setup: (_el, t) => {
      const out = readout(t);
      const stage = t.ownerDocument.createElement('div');
      t.append(stage);
      for (const label of ['Newsletter', 'Boletín'])
        actionButton(t, `Render ${label}`, () => {
          void lib().then(({ renderStaticWarSwitch }) => {
            const html = renderStaticWarSwitch({ label, checked: true });
            out.textContent = `server: ${html}`;
            stage.innerHTML = html;
          });
        });
    },
  },
  {
    title: 'Typed API and events',
    text: 'Every property and event detail ships with TypeScript types.',
    label: 'Typed events',
    attrs: [],
    setup: (el, t) => {
      const out = readout(t);
      out.textContent =
        'war-change: CustomEvent<WarSwitchChangeDetail>\nToggle to see the detail.';
      el.addEventListener('war-change', (event) => {
        const detail = (event as CustomEvent<Record<string, unknown>>).detail;
        out.textContent = Object.entries(detail)
          .map(([key, value]) => `${key}: ${typeof value}`)
          .join('\n');
      });
      actionButton(t, 'toggle()', () => api(el).toggle());
    },
  },
  {
    title: 'Data adapters',
    text: 'toData() and fromData() change the data shape while the display stays.',
    label: 'Adapted',
    attrs: [['adapter', 'yesno']],
    setup: (el, t) => {
      const out = readout(t);
      const show = () => {
        out.textContent = `toData(): ${JSON.stringify(api(el).toData())}`;
      };
      setButtons(
        t,
        el,
        'adapter',
        ['boolean', 'number', 'yesno', 'onoff'],
        show,
      );
      actionButton(t, 'toggle()', () => {
        api(el).toggle();
        show();
      });
    },
  },
  {
    title: 'Portals and micro-frontends',
    text: 'A prefixed copy lives beside the original in any container.',
    label: 'war-switch',
    attrs: [],
    setup: (_el, t) => {
      const box = t.ownerDocument.createElement('div');
      t.append(box);
      for (const prefix of ['acme', 'shop'])
        actionButton(t, `registerWarSwitch(${prefix})`, () => {
          void lib().then(({ registerWarSwitch }) => {
            const tag = registerWarSwitch({ prefix });
            const copy = t.ownerDocument.createElement(tag);
            copy.textContent = tag;
            box.replaceChildren(copy);
          });
        });
      actionButton(t, 'Clear container', () => box.replaceChildren());
    },
  },
  {
    title: 'Lazy loading and bundlers',
    text: 'The library is imported on demand; optional parts render only when used.',
    label: 'Lazy parts',
    attrs: [
      ['lazy-parts', true],
      ['description', 'Rendered on first hover or focus'],
    ],
    setup: (_el, t) => {
      const out = readout(t);
      actionButton(t, "await import('@warlockcode/warui')", () => {
        void lib().then(() => {
          out.textContent = `defined: ${Boolean(customElements.get('war-switch'))}`;
        });
      });
    },
  },
  {
    title: 'Testing utilities per framework',
    text: 'warSwitchTestUtils drives the element without internal selectors.',
    label: 'Under test',
    attrs: [],
    setup: (el, t) => {
      const out = readout(t);
      const run = (
        name: string,
        helper: (u: typeof WarUI.warSwitchTestUtils) => Promise<void>,
      ) =>
        actionButton(t, name, () => {
          void lib().then(async ({ warSwitchTestUtils }) => {
            await helper(warSwitchTestUtils);
            out.textContent += `${name} -> ${api(el).state}\n`;
          });
        });
      run('setData(true)', (u) => u.setData(api(el), true));
      run("interact('click')", (u) => u.interact(api(el), 'click'));
    },
  },
];

export const switchFrameworkExample = switchAreaExample('A10', features);
