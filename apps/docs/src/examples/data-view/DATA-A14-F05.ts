import { dataviewExample } from '../../lib/data-view-example.js';
import { renderPermalinkDemo } from '../../lib/data-view-permalink-demo.js';

export default dataviewExample({
  id: 'DATA-A14-F05',
  title: 'Permalink and export',
  expected:
    'Copy permalink writes a link that restores the knobs, the sort and the selection. A broken or outdated link shows the defaults and says why.',
  openCriteria: [
    {
      index: 3,
      reason:
        'The exported file loads the package, so it does not work offline: the docs build makes no self-contained bundle.',
    },
  ],
  controls: [],
  setup(element, _values, log, button) {
    renderPermalinkDemo(element, log, button);
  },
});
