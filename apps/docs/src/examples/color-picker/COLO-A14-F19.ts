import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F19',
  title: 'No telemetry, storage only on opt-in',
  expected:
    'Nothing is sent or stored; recent colors persist only when enabled with a storage key.',
  controls: [check('persist', 'persistRecentColors')],
  setup(e, v, log, button) {
    const writes: string[] = [];
    e.storageImpl = {
      setItem: (k: string) => writes.push(k),
    } as unknown as Storage;
    e.persistRecentColors = Boolean(v.persist);
    e.storageKey = 'brand-recent';
    button('Change color', () => {
      e.value = '#ff8800';
      log(`storage writes: ${writes.length}`);
    });
  },
});
