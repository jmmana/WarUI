import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { renderPartsDemo } from '../../lib/data-view-parts-demo.js';

export default dataviewExample({
  id: 'DATA-A14-F09',
  title: 'Part attributes',
  expected:
    'Focusing or hovering a part name outlines the matching elements. A ::part() rule typed in the editor styles only those elements of this list. The skeletons and the empty state appear in their states. A part name is added to an element, never renamed: the selected row is told by aria-selected, and a content cell is both cell and content.',
  openCriteria: [
    {
      index: 1,
      reason:
        'The header, row, cell, checkbox, pager, empty and skeleton parts are checked in a rendered list; the other names are only checked in the source.',
    },
  ],
  controls: [
    choice('state', 'State', 'rows', ['rows', 'loading', 'empty']),
    check('selected', 'Select a row'),
  ],
  setup(element, values, log) {
    renderPartsDemo(element, String(values.state), Boolean(values.selected), log);
  },
});
