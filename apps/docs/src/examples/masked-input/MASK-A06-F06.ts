import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A06-F06',
  'Server and client consistency',
  'The same rules travel as a plain JSON definition that another side can load.',
  {
    fields: [
      [
        ['label', 'Source'],
        ['preset', 'id'],
        ['id-type', 'es-nif'],
        ['required', true],
      ],
      [['label', 'Rebuilt from JSON']],
    ],
    buttons: [
      [
        'Copy definition',
        (f) => {
          const json = JSON.stringify(f[0]!.toDefinition());
          f[1]!.fromDefinition(JSON.parse(json));
          return json;
        },
      ],
    ],
    check: {
      run: async (f) => {
        f[1]!.fromDefinition(JSON.parse(JSON.stringify(f[0]!.toDefinition())));
        await f[1]!.updateComplete;
        f[1]!.setValue('12345678z');
        return f[1]!.value;
      },
      expect: '12345678-Z',
    },
  },
);
