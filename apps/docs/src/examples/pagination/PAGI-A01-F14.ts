import {
  labInput,
  labOutput,
  paginationLab,
} from '../../lib/pagination-example.js';

export default paginationLab(
  'PAGI-A01-F14',
  'Input validation and normalization of configuration',
  'Strings, zero, NaN and values beyond the limits are coerced to a usable state, with warnings.',
  "'25' becomes 25, 'abc' falls back to the default with a warning, 0 is raised to minPageSize and values above maxPageSize are capped.",
  [
    ['total-items', '500'],
    ['min-page-size', '5'],
    ['max-page-size', '100'],
  ],
  (target, make) => {
    const pager = make();
    const out = labOutput(target);
    const show = async () => {
      await pager.updateComplete;
      const state = pager.getState();
      const warnings = pager.configWarningList.join(' ') || 'none';
      out.textContent = `pageSize ${state.pageSize}, pages ${state.pageCount}, warnings: ${warnings}`;
    };
    target.append(pager);
    labInput(target, 'pageSize', '10', (value) => {
      pager.pageSize = Number(value);
      void show();
    });
    void show();
  },
);
