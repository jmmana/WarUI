import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F22',
  'Methods under disabled and read-only',
  'Blocked methods say why; force overrides.',
  {
    options: plain,
    props: { readonly: true },
    actions: {
      open: (el) => (el.dataset.result = JSON.stringify(el.show())),
      select: (el) =>
        (el.dataset.result = JSON.stringify(
          (el.selectValues as (...a: unknown[]) => unknown).call(el, ['Mint']),
        )),
      force: (el) =>
        (el.dataset.result = JSON.stringify(
          (el.selectValues as (...a: unknown[]) => unknown).call(el, ['Mint'], {
            force: true,
          }),
        )),
      disable: (el) => (el.disabled = true),
    },
    state: (el) =>
      `result: ${el.dataset.result ?? '—'} · value: ${JSON.stringify(el.getValue())}`,
  },
);
