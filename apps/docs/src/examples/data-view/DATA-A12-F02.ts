import { dataviewExample } from '../../lib/data-view-example.js';
import {
  createPreview,
  getEmployees,
  setTable,
} from '../../lib/data-view-state-demo.js';

const SLICES = ['layout', 'sort', 'filters', 'grouping', 'page', 'selection', 'scroll'] as const;

export default dataviewExample({
  id: 'DATA-A12-F02',
  title: 'Selective State Slices',
  expected:
    'Only the checked slices are captured and restored; the size is that of the JSON shown. include or exclude pick slices, and with strictSlices both at once throws.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    const doc = element.ownerDocument;
    setTable(element, getEmployees(40));
    element.paging = { pageSize: 10 };
    element.stateOptions = { strictSlices: true };
    const set = doc.createElement('fieldset');
    set.innerHTML = `<legend>Slices</legend>${SLICES.map(
      (slice) => `<label><input type="checkbox" value="${slice}" checked> ${slice}</label> `,
    ).join('')}`;
    element.before(set);
    const size = doc.createElement('p');
    size.setAttribute('role', 'status');
    element.before(size);
    const preview = createPreview(element, 'Captured slices');
    const include = () =>
      [...set.querySelectorAll<HTMLInputElement>('input:checked')].map(
        (input) => input.value as (typeof SLICES)[number],
      );
    const show = () => {
      const text = JSON.stringify(element.getState({ include: include() }));
      preview.textContent = text;
      size.textContent = `Payload: ${new Blob([text]).size} bytes`;
    };
    set.addEventListener('change', show);
    element.addEventListener('war-state-change', show);
    void element.updateComplete.then(show);
    let captured: ReturnType<typeof element.getState> | undefined;
    button('Capture', () => {
      captured = element.getState({ include: include() });
      log('captured');
    });
    button('Restore', () => {
      if (captured)
        log(`restored: ${element.setState(captured, { include: include() }).join(', ')}`);
    });
  },
});
