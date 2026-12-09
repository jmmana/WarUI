import { selectDemo } from '../../lib/select-demo-kit.js';

const themes = ['light', 'dark'];
const upgrade = (state: { value?: unknown }) => ({
  value: state.value === 'night' ? 'dark' : 'light',
});
const seed = (version: number) =>
  localStorage.setItem(
    'war-docs-A30-F14',
    JSON.stringify({ version, state: { value: 'night' } }),
  );
if (typeof localStorage !== 'undefined') seed(1);
const setup: Record<string, unknown> = {
  options: themes,
  persistKey: 'war-docs-A30-F14',
  stateVersion: 2,
  migrate: upgrade,
};
let reads = 0;
/** A new key reads the seeded entry again. */
const again = (el: Record<string, unknown>) =>
  (el.persistAdapter = reads++ % 2 ? undefined : 'local');

export default selectDemo(
  'SELE-A30-F14',
  'State schema versioning and migration',
  'Storage holds a version 1 entry and the select expects version 2.',
  {
    attributes: [['label', 'Theme']],
    options: themes,
    props: setup,
    events: ['war-persist-error', 'war-state-restore'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Seed v1 and read, with migrate': (el) => {
        seed(1);
        el.migrate = upgrade;
        again(el);
      },
      'Seed v1 and read, no migrate': (el) => {
        seed(1);
        el.migrate = undefined;
        again(el);
      },
    },
  },
);
