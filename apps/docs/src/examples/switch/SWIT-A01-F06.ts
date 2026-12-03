import {
  check,
  liveSwitch,
  switchExample,
  switchSource,
} from '../../lib/switch-example.js';

export default switchExample(
  {
    featureId: 'SWIT-A01-F06',
    title: 'Controlled mode',
    description: 'The host owns the state: user clicks only request a change.',
    expectedBehavior:
      'In controlled mode the switch follows the host, which here refuses every second request.',
    controls: [check('controlled', 'Controlled', true)],
    render(target, values) {
      let requests = 0;
      const el = liveSwitch(
        target,
        'Beta features',
        values.controlled ? [['controlled', true]] : [],
      );
      if (values.controlled)
        el.addEventListener('war-change', (event) => {
          requests += 1;
          if (requests % 2 === 1)
            el.checked = (
              event as CustomEvent<{ checked: boolean }>
            ).detail.checked;
        });
    },
  },
  (frame) => switchSource(frame, 'Beta features', [['controlled', true]]),
);
