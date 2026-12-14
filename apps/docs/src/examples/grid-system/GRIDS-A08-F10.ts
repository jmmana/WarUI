import { mountGridSystem } from '@warlockcode/warui/components/grid-system/grid-system-mount';
import type { Example } from '../../lib/examples.js';

const source = `const app = mountGridSystem(container, { tagPrefix: 'team-a', properties: { label: 'Team A', items: [{ id: 'a', text: 'Revenue' }] } });
// On micro-frontend unload:
app.dispose();`;
export default {
  featureId: 'GRIDS-A08-F10',
  title: 'Independent micro-frontends',
  description:
    'Two prefixes and shadow containers isolate dashboard instances. Unloading removes the grid and its observers while retaining the caller-owned container.',
  expectedBehavior:
    'Both grids have independent labels and data; repeated mounts reuse their prefix without registry conflicts.',
  status: 'stable',
  element: 'war-grid-system',
  controls: [
    {
      type: 'select',
      name: 'prefix',
      label: 'Team prefix',
      default: 'team-a',
      options: [
        { value: 'team-a', label: 'Team A' },
        { value: 'team-b', label: 'Team B' },
      ],
    },
    {
      type: 'checkbox',
      name: 'shadow',
      label: 'Use shadow container',
      default: true,
    },
  ],
  api: [
    {
      kind: 'function',
      name: 'mountGridSystem(container, options)',
      description:
        'Mounts with tagPrefix and properties; returns element and an idempotent dispose().',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    target.replaceChildren();
    for (const prefix of [String(values.prefix), 'other-team']) {
      const host = doc.createElement('section');
      const heading = doc.createElement('h3');
      heading.textContent = prefix;
      target.append(heading, host);
      const app = mountGridSystem(
        values.shadow ? host.attachShadow({ mode: 'open' }) : host,
        {
          tagPrefix: prefix,
          properties: {
            label: prefix,
            columns: 2,
            items: [
              { id: 'revenue', text: 'Revenue' },
              { id: 'cost', text: 'Cost' },
            ],
          },
        },
      );
      const unload = doc.createElement('button');
      unload.type = 'button';
      unload.textContent = `Unload ${prefix}`;
      unload.addEventListener('click', () => {
        app.dispose();
        unload.disabled = true;
      });
      target.append(unload);
    }
  },
} satisfies Example;
