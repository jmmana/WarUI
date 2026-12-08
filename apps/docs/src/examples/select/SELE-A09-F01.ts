import { selectDemo } from '../../lib/select-demo-kit.js';

const countries = [
  { code: 'co', name: 'Colombia', nativeName: 'Colombia' },
  { code: 'de', name: 'Germany', nativeName: 'Deutschland' },
  { code: 'es', name: 'Spain', nativeName: 'España' },
  { code: 'jp', name: 'Japan', nativeName: '日本' },
];

export default selectDemo(
  'SELE-A09-F01',
  'Default Option Rendering with Label and Value Mapping',
  'Any object shape works: choose which field is the label and which the value.',
  {
    attributes: [['label', 'Country']],
    options: countries,
    props: { optionLabel: 'name', optionValue: 'code' },
    actions: {
      'label: name': (el) => (el.optionLabel = 'name'),
      'label: nativeName': (el) => (el.optionLabel = 'nativeName'),
      'label function': (el) =>
        (el.optionLabel = (o: { name: string; code: string }) =>
          `${o.name} (${o.code})`),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
