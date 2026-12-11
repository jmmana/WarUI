import {
  warResizableBoxApiSymbols,
  type WarResizableBoxManifest,
} from '@warlockcode/warui';
import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A08-F09',
  'TypeScript declarations and Custom Elements Manifest',
  'Search the typed public API of war-resizable-box.',
  {
    setup: ({ log, button }) => {
      const manifest: WarResizableBoxManifest = {
        modules: [
          {
            declarations: [
              {
                tagName: 'war-resizable-box',
                members: [
                  {
                    kind: 'field',
                    name: 'minWidth',
                    type: { text: 'string | number | null' },
                  },
                  {
                    kind: 'method',
                    name: 'resetSize',
                    type: { text: '() => void' },
                  },
                ],
                events: [{ name: 'war-resize', type: { text: 'CustomEvent' } }],
                cssParts: [{ name: 'handle' }],
                cssProperties: [{ name: '--war-resizable-box-border' }],
              },
            ],
          },
        ],
      };
      for (const q of ['', 'min', 'resize'])
        button(`Search "${q}"`, () =>
          log(
            warResizableBoxApiSymbols(manifest, q)
              .map((x) => `${x.group}:${x.name}`)
              .join(', '),
          ),
        );
    },
    code: 'warResizableBoxApiSymbols(manifest, "min")',
  },
);
