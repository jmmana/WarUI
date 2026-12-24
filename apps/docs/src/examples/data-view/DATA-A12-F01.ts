import { dataviewExample } from '../../lib/data-view-example.js';
import {
  createPreview,
  createToggle,
  getEmployees,
  setTable,
} from '../../lib/data-view-state-demo.js';

export default dataviewExample({
  id: 'DATA-A12-F01',
  title: 'View State Snapshot: getState and setState',
  expected:
    'getState returns the whole view as JSON and setState puts it back in one render, with one war-state-restored. Change the view, capture, change it again and restore, or edit the JSON and apply it.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    setTable(element, getEmployees(500));
    element.paging = { pageSize: 10 };
    element.groupOptions = { collapsible: true };
    element.stateOptions = {};
    const animate = createToggle(element, 'Animate restore');
    const preview = createPreview(element, 'Current state');
    const editor = element.ownerDocument.createElement('textarea');
    editor.setAttribute('aria-label', 'State as JSON');
    editor.rows = 6;
    preview.after(editor);
    let captured = '';
    const initial = () => JSON.stringify(element.getState());
    let defaults = '';
    const show = () => {
      preview.textContent = JSON.stringify(element.getState(), null, 2);
    };
    element.addEventListener('war-state-change', show);
    element.addEventListener('war-state-restored', () => queueMicrotask(show));
    void element.updateComplete.then(() => {
      defaults = initial();
      show();
    });
    const restore = (text: string) => {
      const apply = () => {
        element.setState(JSON.parse(text) as ReturnType<typeof element.getState>);
      };
      if (animate.checked && 'startViewTransition' in element.ownerDocument)
        element.ownerDocument.startViewTransition(apply);
      else apply();
    };
    button('Capture snapshot', () => {
      captured = initial();
      editor.value = captured;
      log('captured');
    });
    button('Restore snapshot', () => {
      if (captured) restore(captured);
      log(captured ? 'restored' : 'nothing captured');
    });
    button('Reset to defaults', () => restore(defaults));
    button('Apply', () => {
      try {
        restore(editor.value);
        log('applied');
      } catch {
        log('that is not valid JSON');
      }
    });
  },
});
