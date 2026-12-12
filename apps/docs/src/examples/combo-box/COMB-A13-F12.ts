import { frameworkExample } from '../../lib/combo-framework.js';
import { livePanel } from '../../lib/combo-panels.js';
import { check } from '../../lib/element-example.js';

export default frameworkExample(
  'COMB-A13-F12',
  'Next.js App Router Integration',
  'The generated React entry starts with a use client directive, options are plain serializable data from a server component, and the field submits by name to a server action.',
  {
    'server component': `// app/page.tsx (server)
const countries = await getCountries(); // serializable
export default () => (
  <form action={save}><Picker options={countries} /><button>Save</button></form>
);`,
    'client boundary': `// app/picker.tsx
'use client';
import { WarComboBox } from '@warlockcode/warui-react';
export const Picker = ({ options }) => <WarComboBox name="country" options={options} />;`,
    'client loadOptions': `<WarComboBox name="country" dataSource={({ query }) => fetch(\`/api?q=\${query}\`).then(r => r.json())} />`,
  },
  {
    form: true,
    controls: [check('stream', 'Stream with Suspense', false)],
    setup: (box) => {
      box.name = 'country';
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-change'], (b) => ({
        name: b.name,
        serializable: (() => {
          try {
            JSON.stringify(b.options);
            return true;
          } catch {
            return false;
          }
        })(),
      })),
  },
);
