import { selectDemo } from '../../lib/select-demo-kit.js';

let saved: object = { value: 'Canada' };
const call = (el: unknown) =>
  el as {
    getState(): object;
    setState(state: object, options?: object): void;
  };

export default selectDemo(
  'SELE-A30-F02',
  'Restore state from a snapshot',
  'Save, change the choice, then restore. A silent restore sends no war-change.',
  {
    attributes: [['label', 'Country']],
    options: ['Canada', 'Chile', 'Colombia'],
    props: { value: 'Canada' },
    events: ['war-change', 'war-state-restore'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Save snapshot': (el) => (saved = call(el).getState()),
      'Restore snapshot': (el) => call(el).setState(saved),
      'Restore silently': (el) => call(el).setState(saved, { silent: true }),
    },
  },
);
