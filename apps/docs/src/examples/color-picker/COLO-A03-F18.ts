import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F18',
  title: 'Arithmetic expressions in channel fields',
  expected:
    'Type 10 + 20 * 2, or +10, *2 and / 4 to work on the current value. A minus glued to a number is an absolute value, a minus followed by a space is relative. Division by zero, unbalanced parentheses and long expressions are invalid. No eval is used.',
  controls: [
    check('expr', 'allowExpressions', true),
    check('suffix', 'allowUnitSuffix', true),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showChannelFields = true;
    e.allowExpressions = Boolean(v.expr);
    e.allowUnitSuffix = Boolean(v.suffix);
    for (const name of ['expressionEvaluated', 'invalidInput'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
