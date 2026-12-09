import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F04',
  'Value serializer',
  'The form receives id:1 instead of JSON.',
  {
    options: [
      { label: 'Home', value: { id: 1 } },
      { label: 'Work', value: { id: 2 } },
    ],
    props: { serialize: (v: { id: number } | null) => (v ? `id:${v.id}` : '') },
    form: true,
  },
);
