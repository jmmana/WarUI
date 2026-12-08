import type { Example } from './examples.js';
import { action, triStateExample } from './tri-state-example.js';
import type { WarTriStateCheckbox } from '@warlockcode/warui';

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
const pre = (t: HTMLElement) => {
  const o = t.ownerDocument.createElement('pre');
  t.append(o);
  return o;
};
const aria = (c: WarTriStateCheckbox, o: HTMLElement) => () => {
  const b = c.shadowRoot?.querySelector('button');
  o.textContent = `role=${b?.getAttribute('role')} aria-checked=${b?.getAttribute('aria-checked')} aria-invalid=${b?.getAttribute('aria-invalid')} aria-required=${b?.getAttribute('aria-required')}`;
};

const specs: Spec[] = [
  {
    title: 'ARIA role and mixed state sync',
    text: 'The control exposes role=checkbox and aria-checked true, false or mixed.',
    api: [
      [
        'state, indeterminate, aria-checked',
        'ARIA state follows the tri-state model.',
      ],
    ],
    setup(c, t, r) {
      const o = pre(t);
      const show = aria(c, o);
      cycle(c, t, () => {
        r();
        queueMicrotask(() => void c.updateComplete.then(show));
      });
      void c.updateComplete.then(show);
    },
  },
  {
    title: 'Space activation and Enter ergonomics',
    text: 'Space toggles the control; Enter never toggles or submits by accident.',
    api: [['Space, Enter', 'Space activates, Enter is ignored.']],
    setup(c, t) {
      const o = pre(t);
      let n = 0;
      c.addEventListener('war-change', () => {
        n += 1;
        o.textContent = `Toggles: ${n}`;
      });
      o.textContent = 'Focus the control and press Space or Enter.';
    },
  },
  {
    title: 'Accessible labelling',
    text: 'Name the control with label, aria-label, aria-labelledby or a label element.',
    api: [
      [
        'label, aria-label, aria-labelledby, aria-describedby',
        'Accessible name sources, in priority order.',
      ],
    ],
    setup(c, t) {
      c.label = '';
      c.setAttribute('aria-label', 'Select every row');
      c.description = 'Applies to all rows in the table.';
      const o = pre(t);
      o.textContent = 'Name: "Select every row"';
      action(t, 'Use label property', () => {
        c.removeAttribute('aria-label');
        c.label = 'Visible label';
        o.textContent = 'Name: "Visible label"';
      });
    },
  },
  {
    title: 'Polite live announcements',
    text: 'State changes are announced through a polite live region.',
    api: [
      [
        'announceChanges, announcementFormatter',
        'Opt out or format the announcement.',
      ],
    ],
    setup(c, t, r) {
      cycle(c, t, r);
      const o = pre(t);
      c.addEventListener('war-change', () =>
        queueMicrotask(
          () =>
            void c.updateComplete.then(() => {
              o.textContent = `Live region: ${c.shadowRoot?.querySelector('[role=status]')?.textContent ?? ''}`;
            }),
        ),
      );
      action(t, 'Custom formatter', () => {
        c.announcementFormatter = (s, n) => `${n} is now ${s}`;
      });
      action(t, 'Toggle announceChanges', () => {
        c.announceChanges = !c.announceChanges;
      });
    },
  },
  {
    title: 'Focus-visible ring and focus preservation',
    text: 'Keyboard focus shows a high-visibility ring that can be themed.',
    api: [
      [
        ':focus-visible, --war-tris-focus-ring-color, focus()',
        'Focus ring token and focus helper.',
      ],
    ],
    setup(c, t) {
      action(t, 'Focus Checkbox', () => c.focus());
      action(t, 'Orange ring', () =>
        c.style.setProperty('--war-tris-focus-ring-color', 'orange'),
      );
      action(t, 'Reset ring', () =>
        c.style.removeProperty('--war-tris-focus-ring-color'),
      );
    },
  },
  {
    title: 'Contrast across states',
    text: 'Border, checked background and indicator colours are tokens that keep AA contrast.',
    api: [
      [
        '--war-tris-border-color, --war-tris-checked-bg, --war-tris-indicator-color',
        'Colour tokens for each state.',
      ],
    ],
    setup(c, t, r) {
      c.style.setProperty('--war-tris-border-color', '#1a1a1a');
      c.style.setProperty('--war-tris-checked-bg', '#0b5cad');
      c.style.setProperty('--war-tris-indicator-color', '#ffffff');
      cycle(c, t, r);
    },
  },
  {
    title: 'Windows High Contrast adaptation',
    text: 'In forced-colors mode the indicator uses system colours.',
    api: [
      [
        '@media (forced-colors: active)',
        'System colour mapping for every state.',
      ],
    ],
    setup(c, t, r) {
      cycle(c, t, r);
      const o = pre(t);
      o.textContent = `forced-colors active: ${t.ownerDocument.defaultView?.matchMedia('(forced-colors: active)').matches ?? false}`;
    },
  },
  {
    title: 'Reduced motion',
    text: 'With prefers-reduced-motion the indicator changes instantly.',
    api: [
      [
        'respectReducedMotion, animated',
        'Honours the reduced-motion preference.',
      ],
    ],
    setup(c, t, r) {
      cycle(c, t, r);
      action(t, 'Toggle respectReducedMotion', () => {
        c.respectReducedMotion = !c.respectReducedMotion;
      });
      const o = pre(t);
      o.textContent = `prefers-reduced-motion: ${t.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? false}`;
    },
  },
  {
    title: 'Touch hit-target expansion',
    text: 'On coarse pointers the hit area grows to 44 by 44 pixels.',
    api: [
      ['@media (pointer: coarse)', 'Minimum 44px target on touch devices.'],
    ],
    setup(c, t) {
      const o = pre(t);
      o.textContent = `coarse pointer: ${t.ownerDocument.defaultView?.matchMedia('(pointer: coarse)').matches ?? false}`;
      c.label = 'Touch me';
    },
  },
  {
    title: 'Screen-reader state labels',
    text: 'Custom spoken text for each state is appended to the name.',
    api: [
      [
        'uncheckedLabel, indeterminateLabel, checkedLabel',
        'Spoken state text.',
      ],
    ],
    setup(c, t, r) {
      c.uncheckedLabel = 'none selected';
      c.indeterminateLabel = 'some selected';
      c.checkedLabel = 'all selected';
      cycle(c, t, r);
    },
  },
  {
    title: 'Invalid and required ARIA exposure',
    text: 'required and invalid map to aria-required and aria-invalid.',
    api: [
      [
        'required, invalid, errorMessage',
        'Exposed as aria-required and aria-invalid.',
      ],
    ],
    setup(c, t, r) {
      c.errorMessage = 'Choose an option.';
      const o = pre(t);
      const show = aria(c, o);
      const toggle = (name: 'required' | 'invalid') => () => {
        c[name] = !c[name];
        void c.updateComplete.then(show);
        r();
      };
      action(t, 'Toggle required', toggle('required'));
      action(t, 'Toggle invalid', toggle('invalid'));
      void c.updateComplete.then(show);
    },
  },
  {
    title: 'Dev-mode accessibility diagnostics',
    text: 'In development mode a console warning appears when there is no accessible name.',
    api: [
      [
        'setDevMode(true)',
        'Warns about a missing accessible name; silent in production.',
      ],
    ],
    setup(c, t) {
      const o = pre(t);
      o.textContent =
        'Enable setDevMode(true) and remove the label to see the warning in the console.';
      action(t, 'Remove label', () => {
        c.label = '';
      });
    },
  },
];

export function triStateA11yExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const spec = specs[index];
  if (!spec || featureId !== `TRIS-A05-F${String(index + 1).padStart(2, '0')}`)
    throw new Error(`Unknown tri-state accessibility feature: ${featureId}`);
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
