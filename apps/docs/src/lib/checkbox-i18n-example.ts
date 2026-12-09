import type { WarCheckbox } from '@warlockcode/warui';
import type { Example } from './examples.js';

const features = [
  [
    'RTL layout',
    'Mirror logical label and control flow when the writing direction is RTL.',
  ],
  [
    'Logical spacing',
    'Use inline and block dimensions that adapt to writing direction.',
  ],
  [
    'Translated strings',
    'Resolve built-in labels and state messages from the document language.',
  ],
  [
    'Bidirectional label isolation',
    'Isolate mixed Arabic, Hebrew, and Latin label text.',
  ],
  [
    'Locale-aware counts',
    'Format selected counts using the resolved language.',
  ],
  [
    'Pluralized group messages',
    'Announce group selection counts with localized plural forms.',
  ],
  [
    'Language propagation',
    'Pass the resolved language to the internal checkbox control.',
  ],
  [
    'Mixed page directions',
    'Use LTR and RTL controls side by side on one page.',
  ],
  [
    'Logical label position',
    'Keep start and end label placement meaningful in RTL.',
  ],
  [
    'IME safety',
    'Do not toggle while Enter confirms an input-method composition.',
  ],
  [
    'Localized validation',
    'Show required and group validation messages in the selected language.',
  ],
  [
    'Vertical writing',
    'Use inline and block axes to support vertical writing modes.',
  ],
] as const;

export function checkboxI18nExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `CHEC-A09-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox i18n feature: ${featureId}`);
  return {
    featureId,
    title: feature[0],
    description: feature[1],
    expectedBehavior: feature[1],
    element: 'war-checkbox',
    controls: [
      {
        name: 'lang',
        label: 'Language',
        type: 'select',
        default: 'en',
        options: ['en', 'es'].map((value) => ({ value, label: value })),
      },
      {
        name: 'dir',
        label: 'Direction',
        type: 'select',
        default: 'ltr',
        options: ['ltr', 'rtl'].map((value) => ({ value, label: value })),
      },
      {
        name: 'labelPosition',
        label: 'Label position',
        type: 'select',
        default: 'end',
        options: ['start', 'end'].map((value) => ({ value, label: value })),
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'lang, dir',
        description: 'Set or inherit language and writing direction.',
      },
      {
        kind: 'property',
        name: 'name, labelPosition',
        description:
          'Navigate same-name groups and place the label on a logical side.',
      },
      {
        kind: 'method',
        name: 'getFormattedSelectionCount',
        description:
          'Format the current selection count for the resolved locale.',
      },
    ],
    sources: {
      html: '<war-checkbox lang="es" dir="rtl" label="تحديثات البريد"></war-checkbox>',
      react: '<WarCheckbox lang="es" dir="rtl" label="تحديثات البريد" />',
      angular:
        '<war-checkbox lang="es" dir="rtl" label="تحديثات البريد"></war-checkbox>',
      vue: '<WarCheckbox lang="es" dir="rtl" label="تحديثات البريد" />',
      blazor:
        '<div lang="es" dir="rtl"><WarCheckbox Label="تحديثات البريد" /></div>',
    },
    async render(target, values) {
      const { WarCheckbox: Checkbox } = await import('@warlockcode/warui');
      const dir = String(values.dir ?? 'ltr');
      const lang = String(values.lang ?? 'en');
      const labels =
        index === 7 ? ['Email updates', 'تحديثات البريد'] : ['تحديثات البريد'];
      for (const [position, label] of labels.entries()) {
        const checkbox = new Checkbox() as WarCheckbox;
        checkbox.lang = lang;
        checkbox.dir = position === 0 && index === 7 ? 'ltr' : dir;
        checkbox.name =
          index === 5 || index === 7 ? 'i18n-group' : `i18n-${position}`;
        checkbox.label = label;
        checkbox.labelPosition = String(
          values.labelPosition ?? 'end',
        ) as WarCheckbox['labelPosition'];
        checkbox.required = index === 10;
        checkbox.announceChanges = true;
        target.append(checkbox);
      }
    },
  };
}
