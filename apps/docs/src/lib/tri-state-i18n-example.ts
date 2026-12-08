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
const langs = (c: WarTriStateCheckbox, t: HTMLElement) => {
  for (const l of ['en', 'es', 'ar', 'he'])
    action(t, `lang ${l}`, () => c.setAttribute('lang', l));
};
const dirs = (c: WarTriStateCheckbox, t: HTMLElement) => {
  for (const d of ['ltr', 'rtl', 'auto'])
    action(t, `dir ${d}`, () => c.setAttribute('dir', d));
};

const specs: Spec[] = [
  {
    title: 'Automatic RTL mirroring',
    text: 'The box and label flow mirror when the writing direction is RTL.',
    api: [['dir', 'ltr, rtl or auto; logical properties mirror the layout.']],
    setup(c, t, r) {
      c.label = 'تحديثات البريد';
      cycle(c, t, r);
      dirs(c, t);
    },
  },
  {
    title: 'Bidirectional text isolation',
    text: 'Mixed Arabic, Hebrew and Latin labels are isolated so punctuation stays put.',
    api: [
      [
        'dir="auto", unicode-bidi: isolate',
        'Label, description and error isolate their text.',
      ],
    ],
    setup(c) {
      c.label = 'Email (البريد) Updates שלום!';
      c.description = 'Pricing: 15% (خصم)';
    },
  },
  {
    title: 'Localized state and UI strings',
    text: 'State names and messages come from the active language.',
    api: [
      [
        'locale, lang, getStateName()',
        'Built-in strings in the resolved language.',
      ],
    ],
    setup(c, t, r) {
      cycle(c, t, r);
      langs(c, t);
      const o = pre(t);
      const show = () => {
        o.textContent = `${c.locale}: ${states.map((s) => c.getStateName(s)).join(' | ')}`;
      };
      action(t, 'Show state names', show);
    },
  },
  {
    title: 'Runtime lang and dir mutation',
    text: 'Changing lang or dir updates the control and keeps state and focus.',
    api: [['dir, locale', 'Reacts to lang and dir changes at runtime.']],
    setup(c, t, r) {
      c.setState('indeterminate');
      c.label = 'Runtime switch';
      cycle(c, t, r);
      langs(c, t);
      dirs(c, t);
      action(t, 'Focus', () => c.focus());
    },
  },
  {
    title: 'Localized validation messages',
    text: 'The required message is shown in the active language.',
    api: [['validationMessage, reportValidity()', 'Localized required error.']],
    setup(c, t, r) {
      c.required = true;
      cycle(c, t, r);
      langs(c, t);
      const o = pre(t);
      action(t, 'reportValidity()', () => {
        c.reportValidity();
        o.textContent = c.validationMessage;
      });
    },
  },
  {
    title: 'Localized group count summaries',
    text: 'Counts are formatted with locale numbers and a translated pattern.',
    api: [
      ['formatSelectionSummary(selected, total)', 'Locale-aware summary text.'],
    ],
    setup(c, t) {
      langs(c, t);
      const o = pre(t);
      for (const n of [0, 2, 4])
        action(t, `${n} of 4`, () => {
          o.textContent = c.formatSelectionSummary(n, 4);
        });
    },
  },
  {
    title: 'CJK and tall-script line-height safety',
    text: 'Tall scripts keep readable line height inside the label.',
    api: [['--war-tris-line-height', 'Label line-height token.']],
    setup(c, t, r) {
      c.label = '日本語のラベル、とても長いテキストの例 / ภาษาไทย / हिन्दी';
      c.style.maxInlineSize = '14rem';
      cycle(c, t, r);
      for (const v of ['1.2', '1.5', '1.8'])
        action(t, `line-height ${v}`, () =>
          c.style.setProperty('--war-tris-line-height', v),
        );
    },
  },
  {
    title: 'Accessible state names in the locale',
    text: 'Announcements use the localized state name.',
    api: [['locale, getStateName(), checkedLabel', 'Spoken state text.']],
    setup(c, t, r) {
      cycle(c, t, r);
      langs(c, t);
      const o = pre(t);
      c.addEventListener('war-change', () =>
        queueMicrotask(
          () =>
            void c.updateComplete.then(() => {
              o.textContent =
                c.shadowRoot?.querySelector('[role=status]')?.textContent ?? '';
            }),
        ),
      );
    },
  },
  {
    title: 'RTL error and helper placement',
    text: 'Helper and error text align to the logical start in both directions.',
    api: [
      [
        'text-align: start',
        'Logical inline alignment of helper and error text.',
      ],
    ],
    setup(c, t, r) {
      c.description = 'Helper text aligned to the start.';
      c.required = true;
      c.errorMessage = 'Error text aligned to the start.';
      cycle(c, t, r);
      dirs(c, t);
      action(t, 'reportValidity()', () => c.reportValidity());
    },
  },
  {
    title: 'Multi-script font stack',
    text: 'Set a font stack with fallbacks for several scripts.',
    api: [['--war-tris-font-family', 'Font family token for the label.']],
    setup(c, t) {
      c.label = 'Latin ← عربي → 日本語 → हिन्दी';
      action(t, 'Serif stack', () =>
        c.style.setProperty(
          '--war-tris-font-family',
          'Georgia, "Noto Serif", serif',
        ),
      );
      action(t, 'Mono stack', () =>
        c.style.setProperty(
          '--war-tris-font-family',
          'ui-monospace, "Noto Sans Mono", monospace',
        ),
      );
      action(t, 'Reset', () =>
        c.style.removeProperty('--war-tris-font-family'),
      );
    },
  },
  {
    title: 'Keyboard behaviour in RTL',
    text: 'Space toggles and Tab order stays logical when the direction is RTL.',
    api: [['Space', 'Same activation key in every direction.']],
    setup(c, t) {
      const second = t.ownerDocument.createElement('war-tri-state-checkbox');
      second.label = 'Second';
      t.append(second);
      dirs(c, t);
      const o = pre(t);
      let n = 0;
      c.addEventListener('war-change', () => {
        n += 1;
        o.textContent = `Toggles: ${n}`;
      });
    },
  },
  {
    title: 'Locale-aware value serialization',
    text: 'Per-state submitted values can be customised and read back.',
    api: [
      [
        'checkedValue, indeterminateValue, uncheckedValue, getSerializedValue()',
        'Submitted value per state.',
      ],
    ],
    setup(c, t, r) {
      c.checkedValue = 'sí';
      c.indeterminateValue = 'quizá';
      c.uncheckedValue = 'no';
      cycle(c, t, r);
      const o = pre(t);
      action(t, 'Read values', () => {
        o.textContent = states
          .map((s) => `${s}=${c.getSerializedValue(s)}`)
          .join(' ');
      });
    },
  },
];

export function triStateI18nExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const spec = specs[index];
  if (!spec || featureId !== `TRIS-A07-F${String(index + 1).padStart(2, '0')}`)
    throw new Error(`Unknown tri-state i18n feature: ${featureId}`);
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
