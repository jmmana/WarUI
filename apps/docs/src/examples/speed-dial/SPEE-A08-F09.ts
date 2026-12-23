import manifest from 'virtual:warui-element-manifest/war-speed-dial';
import { warSpeedDialExample } from '../../lib/speed-dial-example.js';
import { speedDialApi } from '../../lib/speed-dial-a09.js';

export default warSpeedDialExample(
  'SPEE-A08-F09',
  'Full TypeScript declarations & W3C Custom Elements Manifest',
  'The shipped custom-elements.json documents every property, attribute, event, method, slot, CSS part and CSS token of war-speed-dial; search it below.',
  {
    setup: ({ stage, el, doc }) => {
      const search = el('input', '', {
        type: 'search',
        'aria-label': 'Search API symbols',
        placeholder: 'Search (open, select, trigger...)',
      }) as HTMLInputElement;
      const out = el('div');
      out.setAttribute('role', 'region');
      out.setAttribute('aria-label', 'API symbols');
      const show = () => {
        out.replaceChildren();
        for (const [group, lines] of Object.entries(
          speedDialApi(manifest as never, search.value),
        )) {
          const heading = doc.createElement('h4');
          heading.textContent = `${group} (${lines.length})`;
          const list = doc.createElement('pre');
          list.style.cssText = 'max-block-size:8rem;overflow:auto;margin:0';
          list.tabIndex = 0;
          list.textContent = lines.join('\n') || 'none';
          out.append(heading, list);
        }
      };
      search.addEventListener('input', show);
      show();
      stage.append(search, out);
    },
    code: "import manifest from '@warlockcode/warui/custom-elements.json';\nimport type { WarSpeedDial, WarSpeedDialAction, WarSpeedDialSelectDetail, WarSpeedDialToggleDetail } from '@warlockcode/warui';",
  },
);
