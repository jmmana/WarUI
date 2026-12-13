import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F22',
  'Cross-field validation',
  'Validators receive sibling values; dependsOn revalidates on change.',
  {
    options: ['Texas', 'Jalisco'],
    props: {
      dependsOn: ['country'],
      validators: [
        (_v: unknown, _o: unknown, ctx: { values: Record<string, unknown> }) =>
          ctx.values.country === 'mx' ? 'Pick a Mexican state' : null,
      ],
    },
    attributes: [['name', 'state']],
    form: true,
  },
);
