import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F11',
  title: 'Hex shorthand, alpha hex and normalization',
  expected:
    '3, 4, 6 and 8 digit values are accepted with or without a hash, 5 and 7 digit values are invalid. Output follows hexCase and hexHashPrefix, and shorthand is used only when every digit pair matches.',
  controls: [
    choice('case', 'hexCase', 'upper', ['lower', 'upper']),
    check('hash', 'hexHashPrefix', true),
    check('short', 'hexShorthandOutput', true),
    check('force', 'forceAlphaHex'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'alpha', 'inputs'];
    e.showAlpha = true;
    e.showHexField = true;
    e.hexCase = v.case as typeof e.hexCase;
    e.hexHashPrefix = Boolean(v.hash);
    e.hexShorthandOutput = Boolean(v.short);
    e.forceAlphaHex = Boolean(v.force);
    e.addEventListener('hexCommit', (event) =>
      log(`hexCommit ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    e.addEventListener('invalidInput', (event) =>
      log(`invalidInput ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
