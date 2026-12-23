import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F26',
  title: 'Binding diagnostics',
  description:
    'With diagnostics.enabled the grid warns once about binding mistakes, with a code; nothing loads when off.',
  expectedBehavior:
    'Each mistake adds one warning and one line to the overlay. Escape closes it.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'controlled',
      label: 'Controlled without handler',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'renew',
      label: 'New object every render',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'slow',
      label: 'Slow getter (50ms)',
      type: 'checkbox',
      default: false,
    },
    { name: 'overlay', label: 'Overlay', type: 'checkbox', default: true },
  ],
  sources: propertyGridSources(
    'grid.diagnostics = { enabled: true, overlay: true, slowGetterMs: 20 };\ngrid.onDiagnostic = ({ code, message, path }) => console.log(code);',
  ),
  async render(target, values) {
    const create = () => {
      const value: Record<string, unknown> = { name: 'demo', version: 1 };
      if (values['slow'])
        Object.defineProperty(value, 'report', {
          enumerable: true,
          get() {
            const until = performance.now() + 50;
            while (performance.now() < until);
            return 'ready';
          },
        });
      return value;
    };
    const grid = await renderPropertyGrid(target, {
      value: create(),
      controlled: Boolean(values['controlled']),
      diagnostics: { enabled: true, overlay: Boolean(values['overlay']) },
    });
    if (!values['renew']) return;
    let renders = 0;
    const timer = setInterval(() => {
      if (!grid.isConnected || (renders += 1) > 5) return clearInterval(timer);
      grid.value = create();
    }, 200);
  },
};

export default example;
