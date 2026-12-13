import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F03',
  title: 'React-style controlled and uncontrolled state',
  expected:
    'In controlled mode a click only emits value-change; the UI changes when the parent writes value back. With "ignore changes" the accordion stays frozen. In uncontrolled mode the accordion manages itself.',
  controls: [
    choice('mode', 'Mode', 'controlled', ['controlled', 'uncontrolled']),
    choice('type', 'expand-mode', 'single', ['single', 'multiple']),
    check('ignore', 'Ignore changes (controlled only)'),
  ],
  attributes: (values) => [['expand-mode', String(values.type)]],
  markup: () =>
    ['intro', 'billing', 'review']
      .map(
        (id) =>
          `<war-accordion-item value="${id}" header="${id}"><p slot="panel">${id} details</p></war-accordion-item>`,
      )
      .join(''),
  setup(accordion, values, log, button) {
    const multiple = values.type === 'multiple';
    if (values.mode === 'uncontrolled') {
      accordion.defaultValue = 'intro';
      return;
    }
    accordion.value = multiple ? ['intro'] : 'intro';
    accordion.addEventListener('war-value-change', (event) => {
      const detail = (event as CustomEvent<{ value: string | string[] | null }>)
        .detail;
      log(
        `onValueChange ${JSON.stringify(detail.value)}${values.ignore ? ' (ignored)' : ''}`,
      );
      if (!values.ignore) accordion.value = detail.value;
    });
    button(
      'open billing',
      () => (accordion.value = multiple ? ['billing'] : 'billing'),
    );
    button('close all', () => (accordion.value = multiple ? [] : null));
  },
});
