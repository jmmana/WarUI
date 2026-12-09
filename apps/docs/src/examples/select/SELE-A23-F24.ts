import { selectDemo, plain, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F24',
  'Errors and results',
  'Bad arguments throw a typed error; refusals return ok: false.',
  {
    options: plain,
    attributes: [multi],
    actions: {
      'bad argument': (el) => {
        try {
          (el.selectValues as (...a: unknown[]) => unknown).call(el, 'Mint');
        } catch (error) {
          el.dataset.result = (error as { code: string }).code;
        }
      },
      veto: (el) => {
        el.addEventListener('war-before-change', (e) => e.preventDefault(), {
          once: true,
        });
        el.dataset.result = JSON.stringify(
          (el.selectValues as (...a: unknown[]) => unknown).call(el, ['Mint']),
        );
      },
    },
    state: (el) =>
      `result: ${el.dataset.result ?? '—'} · value: ${JSON.stringify(el.getValue())}`,
  },
);
