import {
  button,
  choice,
  mountDivider,
  panel,
  reliabilityExample,
} from '../../lib/divider-reliability-example.js';

export default reliabilityExample(
  'DIVI-A09-F07',
  'Error boundaries and recovery',
  'Choose a fault. An error state with a retry appears, an error event is raised and the last good view stays.',
  'error / errorState / retry()',
  'The error state is a role alert, so assistive technology announces it, and retry is a real button.',
  [
    choice('fault', 'Fault type', 'throw', [
      'throw',
      'reject',
      'invalid',
      'none',
    ]),
  ],
  (target, { fault }) => {
    let mode = String(fault);
    const view = mountDivider(target, { items: ['Loaded once'] });
    const output = panel(target, 'Error state');
    view.addEventListener('war-divider-error', (event) => {
      output.value = `error: ${(event as CustomEvent<{ message: string }>).detail.message}`;
    });
    view.itemsProvider = async () => {
      if (mode === 'throw') throw new Error('The provider threw');
      if (mode === 'reject')
        return Promise.reject(new Error('The request was rejected'));
      if (mode === 'invalid') return 42 as never;
      return ['Item 1', 'Item 2'];
    };
    button(target, 'Fix the fault and retry', () => {
      mode = 'none';
      void view
        .retry()
        .then((ok) => (output.value = ok ? 'recovered' : output.value));
    });
  },
  '<war-divider label="Section"></war-divider>\n<script>d.itemsProvider = fetchItems; d.addEventListener("war-divider-error", e => report(e.detail)); await d.retry();</script>',
);
