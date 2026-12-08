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
const choices = (
  t: HTMLElement,
  values: string[],
  run: (v: string) => void,
) => {
  for (const v of values) action(t, v, () => run(v));
};
const note = (t: HTMLElement, text: string) => {
  const p = t.ownerDocument.createElement('p');
  p.textContent = text;
  t.append(p);
};

const specs: Spec[] = [
  {
    title: 'Semantic token system',
    text: 'Resize and recolour the control with --war-tris-* custom properties.',
    api: [
      [
        '--war-tris-size, --war-tris-radius, --war-tris-border-color, --war-tris-checked-bg, --war-tris-indeterminate-bg, --war-tris-indicator-color, --war-tris-gap',
        'Semantic tokens for every visual part.',
      ],
    ],
    setup(c, t, r) {
      cycle(c, t, r);
      choices(t, ['1em', '1.5em', '2em'], (v) =>
        c.style.setProperty('--war-tris-size', v),
      );
      choices(t, ['0', '0.2em', '50%'], (v) =>
        c.style.setProperty('--war-tris-radius', v),
      );
      action(t, 'Reset tokens', () => {
        for (const n of ['size', 'radius'])
          c.style.removeProperty(`--war-tris-${n}`);
      });
    },
  },
  {
    title: 'Automatic and forced themes',
    text: 'Follow the page colour scheme or force light, dark or high-contrast.',
    api: [['theme', 'auto, light, dark or high-contrast.']],
    setup(c, t, r) {
      cycle(c, t, r);
      choices(t, ['auto', 'light', 'dark', 'high-contrast'], (v) => {
        c.theme = v as typeof c.theme;
      });
    },
  },
  {
    title: 'Density presets',
    text: 'Compact, comfortable and spacious spacing around the box and label.',
    api: [['density', 'compact, comfortable or spacious.']],
    setup(c, t, r) {
      cycle(c, t, r);
      choices(t, ['compact', 'comfortable', 'spacious'], (v) => {
        c.density = v as typeof c.density;
      });
    },
  },
  {
    title: 'CSS Shadow Parts',
    text: 'Style base, box, indicator, label, description and error from outside with ::part().',
    api: [
      [
        '::part(base), ::part(box), ::part(indicator), ::part(label), ::part(description), ::part(error)',
        'Granular styling hooks.',
      ],
    ],
    setup(c, t) {
      c.description = 'Styled description';
      const style = t.ownerDocument.createElement('style');
      style.textContent =
        'war-tri-state-checkbox.themed::part(indicator){border-radius:50%}war-tri-state-checkbox.themed::part(label){font-weight:700}war-tri-state-checkbox.themed::part(description){font-style:italic}';
      t.append(style);
      action(t, 'Toggle ::part() styles', () => c.classList.toggle('themed'));
    },
  },
  {
    title: 'Custom indicator icons and slots',
    text: 'Replace the check and dash glyphs with properties or named slots.',
    api: [
      [
        'checkedIcon, indeterminateIcon, slot="checked-icon", slot="indeterminate-icon"',
        'Custom indicator content.',
      ],
    ],
    setup(c, t, r) {
      c.checkedIcon = '★';
      c.indeterminateIcon = '◐';
      cycle(c, t, r);
    },
  },
  {
    title: 'Label placement and alignment',
    text: 'Put the label before or after the box and align it to the center or top.',
    api: [['labelPosition, labelAlign', 'end or start; center or top.']],
    setup(c, t, r) {
      c.label =
        'A long label that wraps over several lines when the container is narrow';
      c.style.maxInlineSize = '16rem';
      cycle(c, t, r);
      choices(t, ['end', 'start'], (v) => {
        c.labelPosition = v as typeof c.labelPosition;
      });
      choices(t, ['center', 'top'], (v) => {
        c.labelAlign = v as typeof c.labelAlign;
      });
    },
  },
  {
    title: 'Shadow DOM encapsulation',
    text: 'Page styles for button and span do not leak into the control.',
    api: [['adoptedStyleSheets', 'Component styles are adopted and isolated.']],
    setup(c, t, r) {
      cycle(c, t, r);
      const style = t.ownerDocument.createElement('style');
      style.textContent =
        'button,span{color:inherit}.leak button{background:Mark!important;padding:2rem!important}';
      t.append(style);
      note(
        t,
        'The outer .leak rule targets button elements on the page, not the control.',
      );
      action(t, 'Toggle leaking page CSS', () => t.classList.toggle('leak'));
    },
  },
  {
    title: 'Variant presets',
    text: 'Default, accent and subtle presets.',
    api: [['variant', 'default, accent or subtle.']],
    setup(c, t, r) {
      c.setState('checked');
      cycle(c, t, r);
      choices(t, ['default', 'accent', 'subtle'], (v) => {
        c.variant = v as typeof c.variant;
      });
    },
  },
  {
    title: 'Light-DOM slots',
    text: 'Provide rich label, description and error content as children.',
    api: [
      [
        'slot="default", slot="description", slot="error"',
        'Light-DOM content slots.',
      ],
    ],
    setup(c, t) {
      c.required = true;
      c.append('Rich label ');
      const em = t.ownerDocument.createElement('em');
      em.textContent = '(slotted)';
      c.append(em);
      const d = t.ownerDocument.createElement('span');
      d.slot = 'description';
      d.textContent = 'Slotted description';
      const e = t.ownerDocument.createElement('strong');
      e.slot = 'error';
      e.textContent = 'Slotted error';
      c.append(d, e);
      action(t, 'reportValidity()', () => c.reportValidity());
    },
  },
  {
    title: 'Print and high-DPI clarity',
    text: 'Print styles keep borders and marks crisp without background colours.',
    api: [['@media print', 'Print-safe indicator styling.']],
    setup(c, t, r) {
      c.setState('checked');
      cycle(c, t, r);
      action(t, 'Print', () => t.ownerDocument.defaultView?.print());
    },
  },
  {
    title: 'Validation and error styling',
    text: 'Invalid state colours the box and shows the error message.',
    api: [['invalid, errorMessage, --war-tris-error-color', 'Error visuals.']],
    setup(c, t) {
      c.errorMessage = 'This choice is required.';
      c.invalid = true;
      action(t, 'Toggle invalid', () => {
        c.invalid = !c.invalid;
      });
      action(t, 'Orange error colour', () =>
        c.style.setProperty('--war-tris-error-color', 'orange'),
      );
    },
  },
  {
    title: 'Disabled and read-only visuals',
    text: 'Disabled dims the control; read-only uses a dashed box and stays focusable.',
    api: [['disabled, readOnly', 'Distinct visual states.']],
    setup(c, t, r) {
      cycle(c, t, r);
      action(t, 'Toggle disabled', () => {
        c.disabled = !c.disabled;
      });
      action(t, 'Toggle readOnly', () => {
        c.readOnly = !c.readOnly;
      });
    },
  },
];

export function triStateThemeExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const spec = specs[index];
  if (!spec || featureId !== `TRIS-A06-F${String(index + 1).padStart(2, '0')}`)
    throw new Error(`Unknown tri-state theme feature: ${featureId}`);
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
