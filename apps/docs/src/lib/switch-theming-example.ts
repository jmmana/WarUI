import { palettes, themes } from '@warlockcode/warui-themes';
import {
  actionButton,
  readout,
  setButtons,
  switchAreaExample,
  type LiveSwitch,
  type SwitchFeature,
} from './switch-example.js';

const on: SwitchFeature['attrs'] = [['checked', true]];

/** Adds an input that writes its value through `apply`. */
function field(
  target: HTMLElement,
  label: string,
  type: string,
  value: string,
  apply: (value: string) => void,
): void {
  const wrap = target.ownerDocument.createElement('label');
  const input = target.ownerDocument.createElement('input');
  input.type = type;
  input.value = value;
  input.addEventListener('input', () => apply(input.value));
  wrap.append(`${label} `, input);
  target.append(wrap);
}
const css = (el: LiveSwitch, text: string, target: HTMLElement) => {
  const style = target.ownerDocument.createElement('style');
  style.textContent = text;
  el.setAttribute('data-demo', '');
  target.append(style);
};
const themeButtons = (el: LiveSwitch, t: HTMLElement, names: string[]) =>
  setButtons(t, el, 'theme', names);

const features: SwitchFeature[] = [
  {
    title: 'Design tokens',
    text: 'Every visual is a --war-* token; edits restyle the switch live.',
    label: 'Token editor',
    attrs: on,
    setup: (el, t) => {
      const tokens: Record<string, string> = {};
      const set = (name: string, value: string) => {
        tokens[name] = value;
        el.tokens = { ...tokens };
      };
      field(t, 'track', 'color', themes.light.success, (v) =>
        set('--war-switch-track-on', v),
      );
      field(t, 'height (rem)', 'number', '1.5', (v) =>
        set('--war-switch-height', `${v}rem`),
      );
    },
  },
  {
    title: 'Light, dark and auto themes',
    text: 'theme switches colours at once; auto follows the system.',
    label: 'Themed switch',
    attrs: [...on, ['theme', 'light']],
    setup: (el, t) => themeButtons(el, t, ['light', 'dark', 'auto']),
  },
  {
    title: 'High-contrast theme',
    text: 'Borders and focus ring become stronger.',
    label: 'High contrast',
    attrs: [...on, ['theme', 'high-contrast']],
    setup: (el, t) => themeButtons(el, t, ['high-contrast', 'light', 'dark']),
  },
  {
    title: 'Density and size scales',
    text: 'Density and size change independently.',
    label: 'Scaled switch',
    attrs: on,
    setup: (el, t) => {
      setButtons(t, el, 'size', ['sm', 'md', 'lg']);
      setButtons(t, el, 'density', ['compact', 'comfortable', 'spacious']);
    },
  },
  {
    title: 'Exposed parts',
    text: 'Style base, track, thumb and label with ::part() without breaking behaviour.',
    label: 'Parts',
    attrs: on,
    setup: (el, t) => {
      const style = t.ownerDocument.createElement('style');
      el.setAttribute('data-demo-parts', '');
      t.append(style);
      for (const [part, rule] of [
        ['track', 'border-radius:2px'],
        ['thumb', 'border-radius:2px'],
        ['label', 'text-decoration:underline'],
      ])
        actionButton(t, `::part(${part})`, () => {
          style.textContent = `war-switch[data-demo-parts]::part(${part}){${rule}}`;
        });
    },
  },
  {
    title: 'State attributes for styling',
    text: 'data-state and :state() reflect the current state immediately.',
    label: 'Stateful',
    attrs: [],
    setup: (el, t) => {
      css(
        el,
        'war-switch[data-demo][data-state="on"]{font-weight:700}war-switch[data-demo][data-state="mixed"]{font-style:italic}',
        t,
      );
      const out = readout(t);
      for (const state of [true, false, 'mixed'])
        actionButton(t, `setChecked(${state})`, () => {
          (el as unknown as { setChecked(v: unknown): void }).setChecked(state);
          void Promise.resolve().then(() => {
            out.textContent = `data-state="${el.dataset.state ?? ''}"`;
          });
        });
    },
  },
  {
    title: 'Brand theming kit',
    text: 'One brand colour builds a complete, contrast-checked theme.',
    label: 'Brand',
    attrs: [...on, ['brand', themes.light.info]],
    setup: (el, t) => {
      const out = readout(t);
      field(t, 'brand', 'color', themes.light.info, (v) => {
        el.brand = v;
        void import('@warlockcode/warui-themes').then(({ createTheme }) => {
          out.textContent = createTheme({ color: v })
            .contrast.map(
              (c) => `${c.name}: ${c.ratio} ${c.pass ? 'ok' : 'low'}`,
            )
            .join('\n');
        });
      });
    },
  },
  {
    title: 'Colour scales and categorical palettes',
    text: 'palette colours the on state; colour-blind safe sets are included.',
    label: 'Palette',
    attrs: [...on, ['palette', 'blues']],
    setup: (el, t) => setButtons(t, el, 'palette', Object.keys(palettes)),
  },
  {
    title: 'Typography and number styling',
    text: 'Font family and scale are tokens; text wraps without overlapping.',
    label: 'A longer label that must stay readable at any scale',
    attrs: on,
    setup: (el, t) => {
      setButtons(t, el, 'fontScale', [1, 1.5, 2]);
      setButtons(t, el, 'tokens', [
        { '--war-font-family': 'serif' },
        { '--war-font-family': 'monospace' },
      ]);
    },
  },
  {
    title: 'Custom templates and slots',
    text: 'Slots replace the default texts and behaviour is unchanged.',
    label: 'Slotted',
    attrs: [
      ['description', 'Default description'],
      ['help-text', 'Default help'],
    ],
    setup: (el, t) => {
      for (const slot of ['description', 'help'])
        actionButton(t, `Fill slot="${slot}"`, () => {
          const node = t.ownerDocument.createElement('em');
          node.slot = slot;
          node.textContent = `Custom ${slot}`;
          el.append(node);
        });
    },
  },
  {
    title: 'Scoped theming and inheritance',
    text: 'The nearest theme wins and nothing leaks outside its region.',
    label: 'Outer region',
    attrs: [...on, ['theme', 'light']],
    setup: (_el, t) => {
      const region = t.ownerDocument.createElement('div');
      region.dataset.theme = 'dark';
      const inner = t.ownerDocument.createElement('war-switch') as LiveSwitch;
      inner.textContent = 'Inner region';
      inner.theme = 'dark';
      inner.checked = true;
      region.append(inner);
      t.append(region);
      themeButtons(inner, t, ['dark', 'high-contrast', '']);
    },
  },
  {
    title: 'Token export and strict style policies',
    text: 'exportTokens() lists the tokens in effect; styles use adopted stylesheets.',
    label: 'Export',
    attrs: [...on, ['theme', 'dark']],
    setup: (el, t) => {
      const out = readout(t);
      actionButton(t, 'exportTokens()', () => {
        const tokens = (
          el as unknown as { exportTokens(): Record<string, string> }
        ).exportTokens();
        out.textContent = JSON.stringify(tokens, null, 2);
      });
    },
  },
];

export const switchThemingExample = switchAreaExample('A08', features);
