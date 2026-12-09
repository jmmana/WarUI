import {
  actionButton,
  readout,
  setButtons,
  switchAreaExample,
  type LiveSwitch,
  type SwitchFeature,
} from './switch-example.js';

interface A11ySwitch {
  accessibleName: string;
  describe(): string;
  itemInfo(): object;
  keyMap(): { key: string; action: string }[];
  keyboardAlternatives: object[];
  describeChanges(): string;
  announce(message: string): void;
  toggle(): boolean;
  focus(): void;
}
const api = (el: LiveSwitch) => el as unknown as A11ySwitch;
const log = (el: LiveSwitch, target: HTMLElement, name: string) => {
  const out = readout(target);
  el.addEventListener(name, (event) => {
    out.textContent += `${JSON.stringify((event as CustomEvent).detail)}\n`;
  });
};
const show = (target: HTMLElement, label: string, value: () => unknown) => {
  const out = readout(target);
  actionButton(target, label, () => {
    const result = value();
    out.textContent =
      typeof result === 'string' ? result : JSON.stringify(result, null, 2);
  });
};

const features: SwitchFeature[] = [
  {
    title: 'Role and accessible name',
    text: 'The switch has the switch role, a computed name and a description.',
    label: 'Wi-Fi',
    attrs: [['description', 'Connects to known networks']],
    setup: (el, t) => {
      actionButton(t, 'Toggle aria-label', () => {
        if (el.hasAttribute('aria-label')) el.removeAttribute('aria-label');
        else el.setAttribute('aria-label', 'Wireless network');
      });
      show(t, 'Computed name', () => api(el).describe());
    },
  },
  {
    title: 'Keyboard map',
    text: 'Every action has a key; the panel lists them and the log shows each use.',
    label: 'Captions (focus and press Space or arrows)',
    attrs: [['keymap', 'space,enter,arrows']],
    setup: (el, t) => {
      log(el, t, 'war-key');
      show(t, 'keyMap()', () => api(el).keyMap());
    },
  },
  {
    title: 'Focus management',
    text: 'Focus lands on the control, stays visible and never traps.',
    label: 'Night mode',
    attrs: [],
    setup: (el, t) => {
      const out = readout(t);
      el.addEventListener('focusin', () => {
        out.textContent = 'focus is on the switch';
      });
      el.addEventListener('focusout', () => {
        out.textContent = 'focus left the switch';
      });
      actionButton(t, 'focus()', () => api(el).focus());
      setButtons(t, el, 'disabled', [true, false]);
    },
  },
  {
    title: 'Screen-reader announcements',
    text: 'Changes are announced; bursts are grouped and verbosity is configurable.',
    label: 'Sync',
    attrs: [],
    setup: (el, t) => {
      log(el, t, 'war-announce');
      setButtons(t, el, 'announceLevel', ['off', 'state', 'verbose']);
      actionButton(t, 'Change from code', () => api(el).toggle());
      actionButton(t, 'Burst of 3', () => {
        for (const n of [1, 2, 3]) api(el).announce(`update ${n}`);
      });
    },
  },
  {
    title: 'Data as text alternative',
    text: 'A text form of the state, which can be shown or hidden, matches the visual.',
    label: 'Location',
    attrs: [['text-alternative', true]],
    setup: (el, t) => setButtons(t, el, 'textAlternative', [true, false]),
  },
  {
    title: 'Item-level semantics',
    text: 'Switches in a group expose their name, value, position and set size.',
    label: 'Email',
    attrs: [['group', 'a11y-items']],
    setup: (el, t) => {
      const other = t.ownerDocument.createElement('war-switch');
      other.setAttribute('group', 'a11y-items');
      other.textContent = 'SMS';
      t.append(other);
      show(t, 'Inspect first item', () => api(el).itemInfo());
      show(t, 'Inspect second item', () =>
        api(other as unknown as LiveSwitch).itemInfo(),
      );
    },
  },
  {
    title: 'Pointer-free alternatives',
    text: 'With the pointer disabled every action remains possible from the keyboard.',
    label: 'Hold or drag me',
    attrs: [
      ['draggable', 'true'],
      ['hold-to-toggle', true],
    ],
    setup: (el, t) => {
      actionButton(t, 'Disable pointer', () => {
        el.style.pointerEvents = el.style.pointerEvents ? '' : 'none';
        api(el).focus();
      });
      show(t, 'keyboardAlternatives', () => api(el).keyboardAlternatives);
    },
  },
  {
    title: 'Tooltips and hover content',
    text: 'Details appear on focus and hover, persist while hovered and close with Escape.',
    label: 'Data saver',
    attrs: [
      ['tooltip', 'Reduces image quality on mobile networks.'],
      ['show-on-focus', true],
    ],
    setup: (el, t) => {
      actionButton(t, 'Focus the switch', () => api(el).focus());
      setButtons(t, el, 'showOnFocus', [true, false]);
    },
  },
  {
    title: 'High contrast and forced colours',
    text: 'States stay visible by position and border, not by colour alone.',
    label: 'Contrast preview',
    attrs: [
      ['theme', 'high-contrast'],
      ['on-label', 'I'],
      ['off-label', 'O'],
    ],
    setup: (el, t) => setButtons(t, el, 'theme', ['high-contrast', 'auto']),
  },
  {
    title: 'Reduced motion',
    text: 'The system preference is honoured and can be overridden; state stays clear.',
    label: 'Animated switch',
    attrs: [['duration', '600']],
    setup: (el, t) => {
      setButtons(t, el, 'motion', ['auto', 'reduce', 'full']);
      actionButton(t, 'Toggle', () => api(el).toggle());
    },
  },
  {
    title: 'Touch and magnification',
    text: 'Targets keep a 44px minimum and the layout survives zoom.',
    label: 'Large target',
    attrs: [['touch-targets', true]],
    setup: (el, t) => {
      setButtons(t, el, 'size', ['sm', 'md', 'lg']);
      for (const zoom of ['100%', '200%'])
        actionButton(t, `zoom ${zoom}`, () => {
          t.style.fontSize = zoom;
        });
    },
  },
  {
    title: 'Descriptions of change over time',
    text: 'describeChanges() summarises what changed since the last time and speaks it.',
    label: 'Auto update',
    attrs: [],
    setup: (el, t) => {
      actionButton(t, 'Update', () => api(el).toggle());
      show(t, 'describeChanges()', () => api(el).describeChanges());
    },
  },
];

export const switchA11yExample = switchAreaExample('A07', features);
