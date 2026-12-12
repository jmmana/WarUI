import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { cities } from '../../lib/combo-data.js';
import { runStress } from '../../lib/combo-stress.js';

export default warComboBoxExample(
  'COMB-A11-F19',
  'Memory Footprint and Leak-Free Teardown',
  'destroy() releases observers, workers, caches and listeners. The stress run mounts, opens, filters and destroys a 100,000-option combo box and reports how many are still reachable.',
  [['virtual-scroll', true]],
  {
    options: cities(1000),
    actions: [
      [
        'Start stress run',
        (box) => {
          const data = cities(100_000);
          void runStress(
            box.ownerDocument,
            data,
            200,
            () => box.isConnected,
            (done) => {
              box.title = `${done} of 200`;
            },
          ).then((result) => {
            if (box.isConnected) box.title = JSON.stringify(result);
          });
        },
      ],
      ['Clear caches', (box) => box.clearCaches()],
      ['Destroy', (box) => box.destroy()],
    ],
  },
);
