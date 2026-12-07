import { check, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A09-F08',
  title: 'Empty, loading and invalid',
  expectedBehavior: 'Each state is visible.',
  controls: [check('loading', 'Loading'), check('invalid', 'Invalid')],
  attributes: (v) => [
    ['empty-content', 'Type the code'],
    ...(v.loading ? [['loading', true] as const] : []),
    ...(v.invalid ? [['invalid', true] as const] : []),
  ],
});
