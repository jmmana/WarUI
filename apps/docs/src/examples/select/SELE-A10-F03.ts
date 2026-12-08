import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo('SELE-A10-F03', 'Panel offset', 'The gap is 16 px.', {
  attributes: [['panel-offset', '16']],
  actions: { Open: (e) => e.show() },
});
