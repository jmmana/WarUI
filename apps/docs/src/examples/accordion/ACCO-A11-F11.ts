import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F11',
  title: 'Form fields inside panels: mount strategy and value retention',
  expected:
    'With eager (keep mounted) values persist and appear in FormData even when the panel is collapsed. With unmount the fields are removed on collapse and their values are lost.',
  controls: [
    choice('mount', 'mountStrategy', 'eager', ['eager', 'lazy', 'unmount']),
    choice('type', 'expandMode', 'multiple', ['single', 'multiple']),
  ],
  attributes: (values) => [['expand-mode', String(values.type)]],
  markup: () =>
    ['shipping', 'billing', 'notes']
      .map(
        (name) =>
          `<war-accordion-item value="${name}" header="${name}"><label slot="panel">${name} <input name="${name}"></label></war-accordion-item>`,
      )
      .join(''),
  setup(accordion, values, log, button) {
    accordion.mountStrategy = values.mount as 'eager' | 'lazy' | 'unmount';
    const form = accordion.ownerDocument.createElement('form');
    accordion.before(form);
    form.append(accordion);
    form.addEventListener('submit', (event) => event.preventDefault());
    button('Submit', () => {
      const data = [...new FormData(form).entries()].map(
        ([key, value]) =>
          `${key}=${typeof value === 'string' ? value : value.name}`,
      );
      log(`FormData: ${data.join(', ') || '(empty)'}`);
    });
  },
});
