import { selectDemo } from '../../lib/select-demo-kit.js';

const ship = ['Standard', 'Express', 'Pick up'];
const setup = {
  options: ship,
  persistKey: 'war-docs-A30-F06',
  persistAdapter: 'session',
};

export default selectDemo(
  'SELE-A30-F06',
  'sessionStorage persistence adapter',
  'The choice is kept for this tab only: it survives a reload, a new tab starts empty.',
  {
    attributes: [['label', 'Shipping']],
    options: ship,
    props: setup,
    state: (el) =>
      `value: ${JSON.stringify(el.getValue())} | stored: ${sessionStorage.getItem('war-docs-A30-F06') ?? 'nothing'}`,
    actions: {
      'Reload page': () => location.reload(),
    },
  },
);
