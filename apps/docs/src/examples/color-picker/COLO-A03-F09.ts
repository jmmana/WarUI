import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F09',
  title: 'Invalid input handling and revert',
  expected:
    'Typing text that cannot be parsed logs invalidInput with the raw input, the field id and a reason. In revert mode the field returns to the last committed value, in keep mode the text stays marked invalid. Escape on a dirty field restores the value, and the Revert button discards every edit.',
  controls: [
    choice('behavior', 'invalidBehavior', 'revert', ['revert', 'keep']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'inputs'];
    e.showChannelFields = true;
    e.showHexField = true;
    e.invalidBehavior = v.behavior as typeof e.invalidBehavior;
    button('Revert', () => e.revert());
    for (const name of ['channelChange', 'invalidInput', 'clamp', 'hexCommit'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
