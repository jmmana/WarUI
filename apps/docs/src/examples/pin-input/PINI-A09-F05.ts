import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { pinInputTickSubscribers } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A09-F05',
  title: 'Many instances',
  expectedBehavior: 'Instances share one timer.',
  controls: [],
  attributes: () => [['resend-in', '60']],
  setup: (el, { target, say }) => {
    for (let i = 0; i < 3; i += 1) target.append(el.cloneNode());
    setTimeout(
      () => say(`shared subscribers: ${pinInputTickSubscribers()}`),
      100,
    );
  },
});
