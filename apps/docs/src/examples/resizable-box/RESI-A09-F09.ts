import {
  warResizableBoxGenerateCode,
  type WarResizableBoxFramework,
} from '@warlockcode/warui';
import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A09-F09',
  'Interactive playground and multi-framework code generator',
  'Generated snippets omit default values.',
  {
    setup: ({ s, log, button }) => {
      const props = {
        variant: 'card',
        minWidth: 120,
        handles: 'e s',
        handleStyle: 'line',
      };
      Object.assign(s, props);
      for (const f of [
        'html',
        'react',
        'angular',
        'vue',
        'blazor',
      ] as WarResizableBoxFramework[])
        button(f, () => log(warResizableBoxGenerateCode(props, f)));
    },
    code: 'warResizableBoxGenerateCode(props, "react")',
  },
);
