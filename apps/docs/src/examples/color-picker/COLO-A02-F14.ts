import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F14',
  title: 'Value type: string, object or custom',
  expected:
    'The same color is exposed as a string, as an object with space, coords, alpha and missing, or through serialize. valueCommit carries the typed value and the parsed color.',
  controls: [
    choice('valueType', 'valueType', 'object', ['string', 'object', 'custom']),
  ],
  setup(e, v, log) {
    e.showAlpha = true;
    e.valueType = v.valueType as typeof e.valueType;
    e.serialize = (c) => ({ hue: Math.round(c.h), alpha: c.a });
    e.deserialize = (value) =>
      typeof value === 'object'
        ? { h: 0, s: 100, v: 100, ...(value as object) }
        : String(value);
    e.onError = (error) => log(`error: ${String(error)}`);
    e.value = { h: 215, s: 76, v: 96, a: 0.8 };
    e.addEventListener('valueCommit', (event) =>
      log(
        JSON.stringify((event as CustomEvent<{ value: unknown }>).detail.value),
      ),
    );
  },
});
