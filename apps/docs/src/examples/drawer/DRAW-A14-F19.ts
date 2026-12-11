import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F19',
  title: 'Deprecation warnings and codemod spec',
  description:
    'Deprecated props keep working through an internal shim and emit a one-time development warning with the replacement and the version they will be removed in. A codemod specification describes the automatic rewrites. The docs example shows legacy usage being transformed and both versions behaving the same.',
  expected:
    'Both previews behave the same. The legacy preview logs its deprecation warning once, in development only. The codemod preview shows the diff.',
});
