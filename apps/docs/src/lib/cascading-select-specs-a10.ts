import type { CascadingSpec } from './cascading-select-specs.js';

const open = [['open', true]] as const;

export const cascadingSpecsA10: Record<string, CascadingSpec> = {
  'CASC-A10-F01': [
    'Plain JavaScript usage',
    'The element works from markup, with options set as a property and standard DOM events.',
    { attributes: [...open] },
  ],
  'CASC-A10-F02': [
    'React wrapper',
    'WarCascadingSelect maps props to properties and callbacks to events.',
    { attributes: [...open] },
  ],
  'CASC-A10-F03': [
    'Angular component',
    'The Angular wrapper binds inputs and outputs.',
    { attributes: [...open] },
  ],
  'CASC-A10-F04': [
    'Vue wrapper',
    'The Vue wrapper supports v-model.',
    { attributes: [...open] },
  ],
  'CASC-A10-F05': [
    'Blazor component',
    'The Blazor component supports @bind-Value and event callbacks.',
    { attributes: [...open] },
  ],
  'CASC-A10-F06': [
    'Typed API and generics',
    'Option, value and event types are published with the package.',
    { attributes: [...open], state: (e) => `value type: ${typeof e['value']}` },
  ],
  'CASC-A10-F07': [
    'Event mapping across frameworks',
    'Every war- event maps to a callback in each wrapper.',
    {
      events: ['war-change', 'war-expand', 'war-openchange'],
      actions: { Open: (e) => e.show() },
    },
  ],
  'CASC-A10-F08': [
    'Form library integration',
    'A form adapter reports value, touched, dirty and reset.',
    {
      form: true,
      props: { defaultValue: ['mx', 'jal', 'gdl'] },
      state: (e) => `dirty: ${String(e['dirty'])}`,
    },
  ],
  'CASC-A10-F09': [
    'Server rendering and hydration',
    'A static text fallback shows the value before the element upgrades.',
    { props: { value: ['co', 'ant', 'med'] } },
  ],
  'CASC-A10-F10': [
    'Templates and slots in each framework',
    'Option templates and prefix and suffix slots are available everywhere.',
    {
      attributes: [...open],
      props: { optionTemplate: (n: { label: string }) => `★ ${n.label}` },
    },
  ],
  'CASC-A10-F11': [
    'Controlled and uncontrolled state',
    'A controlled select changes only when the host sets the value.',
    {
      attributes: [...open],
      props: { value: ['co', 'ant', 'med'] },
      actions: {
        Controlled: (e) => {
          e['controlled'] = true;
        },
        'Set by host': (e) => e.setValue(['mx', 'jal', 'gdl']),
      },
    },
  ],
  'CASC-A10-F12': [
    'Packaging, tree-shaking and CDN use',
    'Import only the element or use the CDN bundle.',
    { attributes: [...open] },
  ],
};
