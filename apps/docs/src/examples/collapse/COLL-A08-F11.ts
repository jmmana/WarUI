import { check } from '../../lib/element-example.js';
import {
  entry,
  frameworkExample,
  panel,
} from '../../lib/collapse-framework-example.js';

export default frameworkExample(
  {
    featureId: 'COLL-A08-F11',
    title: 'Lazy module loading',
    description:
      'Load the element registration only when it is used and opt into framework utilities separately.',
    expectedBehavior:
      'The label is present before loading. The readout lists the uncompressed size of the standalone module and the optional utility entry.',
    controls: [check('utilities', 'Include the adapter module')],
    async render(target, { utilities }) {
      const view = target.ownerDocument.createElement('war-collapse');
      const label = target.ownerDocument.createElement('strong');
      label.slot = 'label';
      label.textContent = 'Details';
      view.append(label);
      target.append(view);
      const output = panel(target, 'Module size');
      output.value = 'Loading module…';
      const base = import.meta.env.BASE_URL.replace(/\/$/, '');
      const [response] = await Promise.all([
        fetch(`${base}/assets/war-collapse.mjs`),
        import('@warlockcode/warui/components/collapse/war-collapse'),
      ]);
      if (!response.ok)
        throw new Error('The standalone module could not be loaded.');
      const bytes = (await response.arrayBuffer()).byteLength;
      const size = `Standalone module ${bytes.toLocaleString('en')} bytes`;
      if (utilities) {
        const [helper] = await Promise.all([
          import('@warlockcode/warui/components/collapse/framework?raw'),
          import('@warlockcode/warui/components/collapse/framework'),
        ]);
        const helperBytes = new TextEncoder().encode(helper.default).byteLength;
        output.value = `${size}; framework utilities entry ${helperBytes.toLocaleString('en')} bytes`;
      } else {
        output.value = size;
      }
    },
  },
  {
    html: `// A bundler or an import map resolves this package specifier.
await import('${entry}');
// The browser upgrades existing markup, including the slotted label.`,
  },
);
