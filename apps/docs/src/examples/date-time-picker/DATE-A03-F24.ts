import {
  blurInput,
  check,
  pickerExample,
  typeInto,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F24',
  title: 'Custom parser hook',
  description:
    'A parse hook can resolve shortcut text such as today, tomorrow or +3d before normal parsing.',
  expectedBehavior:
    'Shortcut text resolves to dates on commit; other input falls through to the pattern parsing. parsedWith reports hook for shortcuts.',
  controls: [check('hook', 'enable hook', true)],
  api: [
    {
      kind: 'Property',
      name: 'parse',
      type: '(text, context) => Date | number | null | undefined',
      description: 'Return a date to take over, undefined to fall through.',
    },
    {
      kind: 'Property',
      name: 'parsedWith',
      type: 'string | undefined',
      description: 'hook, a pattern or iso.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['format', 'yyyy-MM-dd'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    format: 'yyyy-MM-dd',
    parse:
      v.hook === true
        ? (t: string) => {
            const day = 86_400_000;
            const base = Math.floor(Date.now() / day) * day;
            const m = /^([+-])(\d+)d$/.exec(t);
            if (t === 'today') return base;
            if (t === 'tomorrow') return base + day;
            if (m) return base + Number(m[2]) * day * (m[1] === '-' ? -1 : 1);
            return undefined;
          }
        : undefined,
  }),
  setup(h, v) {
    for (const sample of ['today', 'tomorrow', '+3d', '2025-03-14'])
      h.button('Type ' + sample, () => {
        typeInto(h.el, sample);
        blurInput(h.el);
      });
  },
  describe: (h) => 'parsedWith = ' + String(h.el.parsedWith),
});
