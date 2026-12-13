import { selectCreateHeadless } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F14',
  'Headless mode via hooks',
  'State, actions and prop getters with no DOM.',
  {
    attributes: [['label', 'Headless mode via hooks']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const h = selectCreateHeadless(['a', 'b', 'c']);
        h.actions.open();
        h.actions.move(1);
        h.actions.select(1);
        return JSON.stringify([
          h.state.selected,
          h.getTriggerProps()['aria-expanded'],
          h.getOptionProps(1)['aria-selected'],
        ]);
      })(),
  },
);
