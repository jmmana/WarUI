import type { WarTriStateCheckbox } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { action, triStateExample } from './tri-state-example.js';

type Spec = {
  title: string;
  text: string;
  api: [string, string][];
  setup: (c: WarTriStateCheckbox, t: HTMLElement, r: () => void) => void;
};
const states = ['unchecked', 'indeterminate', 'checked'] as const;
const cycle = (c: WarTriStateCheckbox, t: HTMLElement, r: () => void) => {
  for (const s of states)
    action(t, s, () => {
      c.setState(s);
      r();
    });
};
const out = (t: HTMLElement) => t.ownerDocument.createElement('pre');
const more = (t: HTMLElement, label: string): WarTriStateCheckbox => {
  const el = t.ownerDocument.createElement('war-tri-state-checkbox');
  el.label = label;
  t.append(el);
  return el;
};

const specs: Spec[] = [
  {
    title: 'Hover and active press feedback',
    text: 'Hover and press the control; the readout shows the interaction state.',
    api: [[':hover, :active', 'Pointer feedback styles on the indicator.']],
    setup(c, t) {
      const o = out(t);
      t.append(o);
      const show = (s: string) => {
        o.textContent = `Interaction: ${c.disabled ? 'disabled' : c.readOnly ? 'readOnly' : s}`;
      };
      show('idle');
      c.addEventListener('pointerenter', () => show('hover'));
      c.addEventListener('pointerleave', () => show('idle'));
      c.addEventListener('pointerdown', () => show('active'));
      c.addEventListener('pointerup', () => show('hover'));
      c.addEventListener('focusin', () => show('focused'));
      action(t, 'Toggle disabled', () => {
        c.disabled = !c.disabled;
        show('idle');
      });
      action(t, 'Toggle readOnly', () => {
        c.readOnly = !c.readOnly;
        show('idle');
      });
    },
  },
  {
    title: 'Smooth indicator morphing',
    text: 'Toggle animation and pick a transition duration while cycling states.',
    api: [
      [
        'animated, transitionDuration',
        'Indicator transition on or off, with a duration in ms.',
      ],
    ],
    setup(c, t, r) {
      cycle(c, t, r);
      action(t, 'Toggle animated', () => {
        c.animated = !c.animated;
      });
      for (const ms of [0, 150, 400])
        action(t, `${ms}ms`, () => {
          c.transitionDuration = ms;
        });
    },
  },
  {
    title: 'Read-only mode',
    text: 'Attempted edits are counted while readOnly keeps the state unchanged.',
    api: [['readOnly', 'Locks edits while keeping focus and state clarity.']],
    setup(c, t, r) {
      c.readOnly = true;
      const o = out(t);
      t.append(o);
      let tries = 0;
      c.addEventListener('click', () => {
        tries += 1;
        queueMicrotask(() => {
          o.textContent = `Attempts: ${tries} · State: ${c.getState()}`;
          r();
        });
      });
      action(t, 'Toggle readOnly', () => {
        c.readOnly = !c.readOnly;
      });
    },
  },
  {
    title: 'Clickable label and hit area',
    text: 'Clicking the box or the label cycles; a link in the description does not.',
    api: [
      ['label hit target', 'The whole control row is one interactive target.'],
    ],
    setup(c, t) {
      c.label = 'Accept the terms';
      const p = t.ownerDocument.createElement('p');
      const a = t.ownerDocument.createElement('a');
      a.href = '#terms';
      a.textContent = 'Read the terms';
      a.addEventListener('click', (e) => e.preventDefault());
      p.append(a);
      t.append(p);
    },
  },
  {
    title: 'Inline state badge',
    text: 'Show a badge with the current state name.',
    api: [['showStateBadge', 'Renders the state name next to the indicator.']],
    setup(c, t, r) {
      c.showStateBadge = true;
      cycle(c, t, r);
      action(t, 'Toggle showStateBadge', () => {
        c.showStateBadge = !c.showStateBadge;
      });
    },
  },
  {
    title: 'Programmatic focus and blur',
    text: 'Move focus into the control and release it from code.',
    api: [['focus(), blur()', 'Move and release focus on the inner control.']],
    setup(c, t) {
      const o = out(t);
      t.append(o);
      const show = (s: string) => {
        o.textContent = `Focus: ${s}`;
      };
      show('blurred');
      c.addEventListener('focusin', () => show('focused'));
      c.addEventListener('focusout', () => show('blurred'));
      action(t, 'Focus Checkbox', () => c.focus());
      action(t, 'Blur Checkbox', () => c.blur());
    },
  },
  {
    title: 'Batch state synchronization',
    text: 'Apply a preset map of states to five privacy checkboxes.',
    api: [
      [
        'applyCheckboxStates(items, nextStateMap)',
        'Applies states by name and returns the changed count.',
      ],
    ],
    setup(c, t) {
      c.name = 'ads';
      c.label = 'Ads';
      const names = ['analytics', 'email', 'sharing', 'cookies'];
      const items = [
        c,
        ...names.map((n) => Object.assign(more(t, n), { name: n })),
      ];
      const apply = async (map: Record<string, (typeof states)[number]>) => {
        const { applyCheckboxStates } = await import('@warlockcode/warui');
        applyCheckboxStates(items, map);
      };
      const all = (s: (typeof states)[number]) =>
        Object.fromEntries(items.map((i) => [i.name, s]));
      action(t, 'All On', () => void apply(all('checked')));
      action(
        t,
        'Recommended Mixed',
        () =>
          void apply({
            ads: 'unchecked',
            analytics: 'indeterminate',
            email: 'checked',
            sharing: 'unchecked',
            cookies: 'indeterminate',
          }),
      );
      action(t, 'All Off', () => void apply(all('unchecked')));
    },
  },
  {
    title: 'Space key handling and scroll prevention',
    text: 'Space toggles once per press and the container does not scroll.',
    api: [['Space', 'Toggles on Space and never scrolls the container.']],
    setup(c, t) {
      const box = t.ownerDocument.createElement('div');
      box.style.cssText = 'height:80px;overflow:auto;border:1px solid';
      const pad = t.ownerDocument.createElement('div');
      pad.style.height = '300px';
      box.append(c, pad);
      t.append(box);
      const o = out(t);
      t.append(o);
      let n = 0;
      const show = () => {
        o.textContent = `Toggles: ${n} · Scroll: ${box.scrollTop}`;
      };
      c.addEventListener('war-change', () => {
        n += 1;
        show();
      });
      c.addEventListener('keydown', (e) => {
        if (e.key === ' ') e.preventDefault();
      });
      show();
    },
  },
  {
    title: 'Shift-click reverse step',
    text: 'Click advances along the cycle; Shift+Click steps backward.',
    api: [['Shift+Click, stepPrev()', 'Reverse step through cycleOrder.']],
    setup(c, t) {
      const o = out(t);
      t.append(o);
      c.addEventListener('war-change', (e) => {
        const d = (e as CustomEvent<{ state: string; previousState: string }>)
          .detail;
        o.textContent += `${d.previousState} -> ${d.state}\n`;
      });
      action(t, 'stepPrev()', () => c.stepPrev());
    },
  },
  {
    title: 'State history metadata',
    text: 'Record timestamped transitions and clear them on demand.',
    api: [
      [
        'trackHistory, getStateHistory(), clearStateHistory()',
        'Opt-in transition log.',
      ],
    ],
    setup(c, t, r) {
      c.trackHistory = true;
      cycle(c, t, r);
      const o = out(t);
      t.append(o);
      const show = () => {
        o.textContent = c
          .getStateHistory()
          .map((h) => `${new Date(h.at).toISOString()} ${h.from} -> ${h.to}`)
          .join('\n');
      };
      c.addEventListener('war-change', () => queueMicrotask(show));
      action(t, 'Toggle trackHistory', () => {
        c.trackHistory = !c.trackHistory;
      });
      action(t, 'Clear History', () => {
        c.clearStateHistory();
        show();
      });
    },
  },
  {
    title: 'Inline and stacked layout',
    text: 'Switch a group of three checkboxes between vertical and horizontal flow.',
    api: [
      ['orientation', 'Layout flow of a list of checkboxes (container CSS).'],
    ],
    setup(c, t) {
      const g = t.ownerDocument.createElement('div');
      g.style.cssText = 'display:flex;flex-direction:column;gap:0.5rem';
      c.label = 'Email';
      g.append(c, more(t, 'SMS'), more(t, 'Push'));
      t.prepend(g);
      for (const o of ['vertical', 'horizontal'])
        action(t, o, () => {
          g.style.flexDirection = o === 'vertical' ? 'column' : 'row';
        });
    },
  },
  {
    title: 'Single-line and multi-line label alignment',
    text: 'The box stays aligned with wrapped labels in narrow or wide containers.',
    api: [['label layout', 'Flex alignment of the box and label.']],
    setup(c, t, r) {
      const g = t.ownerDocument.createElement('div');
      g.style.cssText =
        'width:320px;display:flex;flex-direction:column;gap:0.5rem';
      c.label = 'Short label';
      const long = more(
        t,
        'A much longer label that wraps over several lines in a narrow container',
      );
      g.append(c, long);
      t.prepend(g);
      cycle(c, t, r);
      action(t, 'Narrow', () => {
        g.style.width = '160px';
      });
      action(t, 'Wide', () => {
        g.style.width = '420px';
      });
    },
  },
];

export function triStateInteractionExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const spec = specs[index];
  if (!spec || featureId !== `TRIS-A04-F${String(index + 1).padStart(2, '0')}`)
    throw new Error(`Unknown tri-state interaction feature: ${featureId}`);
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
