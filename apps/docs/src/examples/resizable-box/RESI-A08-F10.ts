import { warResizableBoxDependencyAudit } from '@warlockcode/warui';
import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A08-F10',
  'Tree-shakeable ESM subpaths and dependency audit',
  'Reports runtime dependencies from the package manifest.',
  {
    setup: ({ log, button }) => {
      button('Audit manifest', () => {
        const a = warResizableBoxDependencyAudit({
          dependencies: {
            lit: '3.3.3',
            '@warlockcode/warui-core': 'workspace:*',
          },
          license: 'Apache-2.0',
          sideEffects: ['./dist/components/**/war-*.js'],
        });
        log(
          `runtime: ${a.runtime.join(', ')}; third-party: ${a.thirdParty.join(', ') || 'none'}; license ${a.license}; tree-shakeable ${a.treeShakeable}`,
        );
      });
    },
    code: 'warResizableBoxDependencyAudit(packageJson)',
  },
);
