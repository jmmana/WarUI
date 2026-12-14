import { PLAYGROUND_DEFAULTS, generateSnippet } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F02',
  title: 'Copy-ready snippets for every framework',
  expected:
    'Snippets for five frameworks omit default options and are stable between renders.',
  controls: [
    choice('fw', 'framework', 'react', [
      'vanilla',
      'web-component',
      'react',
      'vue',
      'angular',
    ]),
    check('alpha', 'alpha'),
  ],
  setup(e, v, log) {
    const state = {
      ...PLAYGROUND_DEFAULTS,
      alpha: Boolean(v.alpha),
    } as typeof PLAYGROUND_DEFAULTS;
    log(generateSnippet(state, v.fw as 'react'));
  },
});
