import { selectDemo, later } from '../../lib/select-demo-kit.js';

const langs = ['English', 'Español', 'Français'];
let failing = false;
const saved = () =>
  JSON.parse(
    sessionStorage.getItem('war-docs-server') ??
      '{"state":{"value":"Español"}}',
  ) as unknown;
const server = {
  read: () =>
    later(null, 800).then(() => {
      if (failing) throw new Error('read failed');
      return saved();
    }),
  write: (_key: string, payload: unknown) =>
    later(null, 300).then(() => {
      if (failing) throw new Error('write failed');
      sessionStorage.setItem('war-docs-server', JSON.stringify(payload));
    }),
  clear: () => sessionStorage.removeItem('war-docs-server'),
};
const setup = {
  options: langs,
  persistKey: 'language',
  persistAdapter: server,
};

export default selectDemo(
  'SELE-A30-F10',
  'Custom async persistence adapter',
  'A pretend server stores the choice with a delay; the select shows loading while reading.',
  {
    attributes: [['label', 'Language']],
    options: langs,
    props: setup,
    events: ['war-persist', 'war-persist-error'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Reload page': () => location.reload(),
      'Fail the next calls': () => (failing = true),
      'Server OK': () => (failing = false),
    },
  },
);
