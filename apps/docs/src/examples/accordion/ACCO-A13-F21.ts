import { buildExampleProject, createZip } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F21',
  title: 'Downloadable offline example projects',
  expected:
    'The zip is generated in the browser. It contains the example source, a manifest pinned to the docs version and, when chosen, the theme and a behaviour test.',
  controls: [
    choice('framework', 'framework', 'html', ['html', 'react', 'vue', 'angular']),
    check('theme', 'include current theme', true),
    check('test', 'include behaviour test', true),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = [{ value: 'a', header: 'Shipping', content: 'Details' }];
    const build = () =>
      buildExampleProject({
        framework: values.framework as 'html',
        version: '0.0.0-docs',
        theme: values.theme ? { '--war-accordion-item-radius': '8px' } : undefined,
        includeTest: Boolean(values.test),
      });
    log(`${Object.keys(build()).join('\n')}\n(${createZip(build()).length} bytes)`);
    button('Download project', () => {
      const blob = new Blob([createZip(build()) as BlobPart], { type: 'application/zip' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `war-accordion-${String(values.framework)}.zip`;
      link.click();
      URL.revokeObjectURL(link.href);
    });
  },
});
